"""Story 2.2: the shared checker and quote matching (FR-10, FR-11, FR-17, AD-6, AD-7)."""

import random

import pytest

from app.modules.generation.checker import MAX_QUOTE_WORDS, check
from app.modules.generation.quotes import find_quote
from app.modules.generation.types import MAX_ITEMS, CandidateItem
from app.modules.notes.service import PageText

PAGE = "Oslo er hovedstaden i Norge. Bergen ligger på vestkysten."
PAGES = [PageText(None, PAGE)]


def cand(
    question: str = "_____ er hovedstaden",
    options: list[str] | None = None,
    correct: int = 0,
    quote: str = "Oslo er hovedstaden i Norge.",
    page_no: int | None = None,
) -> CandidateItem:
    return CandidateItem(
        question,
        ["Oslo", "Bergen", "Tromsø"] if options is None else options,
        correct,
        quote,
        page_no,
    )


def test_fr17_a_good_candidate_passes_and_keeps_its_correct_answer() -> None:
    [item] = check([cand()], PAGES, "seed")
    assert item.options[item.correct_index] == "Oslo"
    assert sorted(item.options) == ["Bergen", "Oslo", "Tromsø"]
    assert item.quote == "Oslo er hovedstaden i Norge."
    assert item.page_no is None


@pytest.mark.parametrize(
    "options",
    [["Oslo", "Bergen"], ["Oslo", "Bergen", "Tromsø", "Stavanger"], []],
)
def test_fr17_wrong_number_of_options_is_removed(options: list[str]) -> None:
    assert check([cand(options=options)], PAGES, "seed") == []


@pytest.mark.parametrize(
    "options",
    [["Oslo", "oslo", "Bergen"], ["Oslo", " Oslo ", "Bergen"], ["Oslo", "Bergen", "Bergen"]],
)
def test_fr17_duplicate_options_are_removed_ignoring_case_and_spaces(options: list[str]) -> None:
    assert check([cand(options=options)], PAGES, "seed") == []


@pytest.mark.parametrize("correct", [-1, 3, 7])
def test_fr17_a_correct_index_outside_the_options_is_removed(correct: int) -> None:
    assert check([cand(correct=correct)], PAGES, "seed") == []


def test_fr17_empty_option_or_question_is_removed() -> None:
    assert check([cand(options=["Oslo", "", "Bergen"])], PAGES, "seed") == []
    assert check([cand(question="  ")], PAGES, "seed") == []


def test_fr17_repeated_question_is_removed_and_the_first_kept() -> None:
    first = cand()
    again = cand(question="_____  ER hovedstaden", quote="Bergen ligger på vestkysten.")
    other = cand(question="Bergen ligger på _____", quote="Bergen ligger på vestkysten.")
    items = check([first, again, other], PAGES, "seed")
    assert [i.quote for i in items] == [
        "Oslo er hovedstaden i Norge.",
        "Bergen ligger på vestkysten.",
    ]


def test_fr11_quote_not_in_the_notes_is_removed() -> None:
    assert check([cand(quote="Trondheim er en by.")], PAGES, "seed") == []


def test_fr11_quote_over_40_words_is_removed_and_40_words_is_kept() -> None:
    long_page = " ".join(f"ord{i}" for i in range(41))
    pages = [PageText(None, long_page)]
    assert check([cand(quote=long_page)], pages, "seed") == []
    exactly_40 = " ".join(f"ord{i}" for i in range(MAX_QUOTE_WORDS))
    assert len(check([cand(quote=exactly_40)], pages, "seed")) == 1


def test_fr11_quote_on_two_pages_gives_the_first_page() -> None:
    pages = [PageText(1, "Intro."), PageText(2, PAGE), PageText(3, PAGE)]
    [item] = check([cand()], pages, "seed")
    assert item.page_no == 2


def test_fr11_quote_across_two_pages_is_removed() -> None:
    pages = [PageText(1, "Oslo er hovedstaden"), PageText(2, "i Norge. Bergen")]
    assert check([cand()], pages, "seed") == []


def test_fr11_page_number_comes_from_the_checker_never_from_the_generator() -> None:
    pages = [PageText(4, PAGE)]
    [item] = check([cand(page_no=99)], pages, "seed")
    assert item.page_no == 4
    [pasted] = check([cand(page_no=99)], PAGES, "seed")
    assert pasted.page_no is None


def test_fr17_at_most_15_items_are_kept() -> None:
    page = " ".join(f"Setning nummer{i} er her." for i in range(20))
    candidates = [cand(f"Spørsmål {i}", quote=f"Setning nummer{i} er her.") for i in range(20)]
    items = check(candidates, [PageText(None, page)], "seed")
    assert len(items) == MAX_ITEMS == 15
    assert items[-1].quote == "Setning nummer14 er her."


def test_fr10_options_are_shuffled_from_seed_and_position_and_repeat_exactly() -> None:
    candidates = [cand(f"Spørsmål {i}", quote="Oslo er hovedstaden i Norge.") for i in range(1)] + [
        cand("Spørsmål b", quote="Bergen ligger på vestkysten.", options=["a", "b", "c"], correct=0)
    ]
    once = check(candidates, PAGES, "seed-1")
    again = check(candidates, PAGES, "seed-1")
    assert once == again
    for position, item in enumerate(once):
        expected = list(candidates[position].options)
        random.Random(f"seed-1:{position}").shuffle(expected)
        assert item.options == expected
        assert item.options[item.correct_index] == candidates[position].options[0]


def test_fr10_a_different_seed_gives_a_different_order_somewhere() -> None:
    page = " ".join(f"Setning nummer{i} er her." for i in range(15))
    candidates = [
        cand(f"Spørsmål {i}", ["a", "b", "c"], 0, f"Setning nummer{i} er her.") for i in range(15)
    ]
    one = check(candidates, [PageText(None, page)], "seed-1")
    two = check(candidates, [PageText(None, page)], "seed-2")
    assert [i.options for i in one] != [i.options for i in two]


@pytest.mark.parametrize(
    "page_text, quote",
    [
        ("Hun sa:\n«Vi møtes   i morgen»\nog gikk.", "Vi møtes i morgen"),  # line breaks, spaces
        ("Han sa “hei” til alle.", 'Han sa "hei" til alle.'),  # quote styles
        ("Han sa «hei» til alle.", 'Han sa "hei" til alle.'),
        ("Det var 1939–1945 i Europa.", "Det var 1939-1945 i Europa."),  # dashes
        ("Det var 1939 — 1945 i Europa.", "Det var 1939 - 1945 i Europa."),
        ("Vi spiser ﬁsk og ﬂatbrød.", "Vi spiser fisk og flatbrød."),  # ligatures
        ("OSLO ER Hovedstaden.", "Oslo er hovedstaden."),  # case
        (
            "Dette er et bruks-\nområde for alle.",
            "Dette er et bruksområde for alle.",
        ),  # hyphenated break
        ("Dette er et bruksom­råde.", "Dette er et bruksområde."),  # soft hyphen
        ("Hun l’ser boka.", "Hun l'ser boka."),  # apostrophes
    ],
)
def test_fr11_quote_normalisation_finds_the_quote_and_keeps_the_original_text(
    page_text: str, quote: str
) -> None:
    found = find_quote(quote, page_text)
    assert found is not None
    assert found in page_text  # the original characters, not the normalised ones
    assert found == found.strip()


def test_fr11_the_saved_quote_is_the_original_span() -> None:
    page = "Før.  Han sa “hei”\ntil  ALLE. Etter."
    [item] = check(
        [cand("Han sa _____", ["hei", "ja", "nei"], 0, 'han sa "hei" til alle.')],
        [PageText(None, page)],
        "seed",
    )
    assert item.quote == "Han sa “hei”\ntil  ALLE."


def test_fr11_no_fuzzy_matching() -> None:
    assert find_quote("Oslo er hovedstad i Norge.", PAGE) is None
    assert find_quote("   ", PAGE) is None


def test_fr11_a_real_hyphen_before_a_capital_is_kept() -> None:
    assert find_quote("Nord-Norge er stort", "Se Nord-\nNorge er stort her") is None
    assert find_quote("Nord-Norge er stort", "Se Nord-Norge er stort her") == "Nord-Norge er stort"


def test_fr10_shuffle_gives_these_fixed_orders_for_these_seeds() -> None:
    """Hard-coded, so a change to the seed formula (AD-7) is noticed."""
    expected = {"b": ["Bergen", "Tromsø", "Oslo"], "d": ["Tromsø", "Oslo", "Bergen"]}
    for seed, options in expected.items():
        assert check([cand()], PAGES, seed)[0].options == options


def test_fr11_a_quote_that_ends_at_a_line_break_hyphen_is_found() -> None:
    found = find_quote("Dette er et bruks-", "Dette er et bruks-\nområde for alle.")
    assert found is not None and found.startswith("Dette er et bruks")


def test_fr11_decomposed_unicode_in_a_quote_matches_composed_text() -> None:
    found = find_quote("Café Oslo", "Det finnes et Café Oslo her.")
    assert found == "Café Oslo"
    decomposed_page = "Det finnes et Café Oslo her."
    assert find_quote("Café Oslo", decomposed_page) == "Café Oslo"


def test_fr11_a_hyphen_does_not_join_across_a_blank_line() -> None:
    assert find_quote("ord ord", "ord-\n\nord her") is None
