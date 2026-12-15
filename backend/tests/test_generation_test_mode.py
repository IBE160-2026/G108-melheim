"""Story 2.2: the test-mode rules (FR-19, addendum 1.3, AD-6)."""

import re

import pytest

from app.modules.generation import test_mode as rules
from app.modules.generation.service import make_items, seed_for
from app.modules.generation.test_mode import BLANK, TestModeGenerator, split_sentences
from app.modules.notes.service import PageText


def gen(text: str, seed: str = "s", lang: str = "nb"):
    return TestModeGenerator(seed).generate([PageText(None, text)], lang)


# Eight or more words each, so the strict length rule applies.
FILLER = (
    "Studentene leser pensum nøye før eksamen hver eneste vår. "
    "Foreleserne forklarer pensum tydelig under hver eneste forelesning. "
    "Biblioteket tilbyr gode lesesaler for alle studentene i byen. "
    "Eksamenene arrangeres vanligvis i desember og juni hvert år. "
    "Studentene bruker pensum aktivt gjennom hele semesteret her. "
    "Foreleserne holder forelesning for studentene hver mandag morgen. "
    "Lesesaler tilbyr studentene stille arbeidsplasser gjennom hele dagen. "
    "Eksamenene vurderes av foreleserne etter strenge kriterier hvert år. "
    "Biblioteket låner ut pensum til studentene gjennom hele semesteret. "
    "Studentene leverer oppgaver til foreleserne hver eneste uke her. "
)


@pytest.mark.parametrize(
    "text, expected",
    [
        ("Vi bruker f.eks. epler og pærer. Neste setning her.", 2),
        ("Mange fag, bl.a. biologi og kjemi, er viktige. Neste setning her.", 2),
        ("Use tools, e.g. a hammer or a saw. Then rest for a while.", 2),
        ("J. R. R. Tolkien skrev boka i 1937. Den ble en suksess.", 2),
        ("Tallet pi er 3.14 omtrent. Det brukes ofte.", 2),
        ("Møtet er 12. mars 2024 klokken ti. Alle må komme.", 2),
        ("Møtet var 12. mars. Alle kom.", 2),
        ("Han heter Dr. Hansen og bor her. Hun bor der.", 2),
        ("Hva er dette? Det er en test! Ja visst.", 3),
        ("Dette er et bruks-\nområde for alle. Det gjelder også andre.", 2),
        ("En setning uten punktum", 1),
    ],
)
def test_fr19_sentence_splitting_copes_with_edge_cases(text: str, expected: int) -> None:
    assert len(split_sentences(text)) == expected


def test_fr19_abbreviation_decimal_and_date_stay_inside_their_sentence() -> None:
    [first, _] = split_sentences("Tallet pi er 3.14 omtrent f.eks. i fysikk. Det brukes ofte.")
    assert first == "Tallet pi er 3.14 omtrent f.eks. i fysikk."
    [first, _] = split_sentences("Møtet er 12. mars 2024 klokken ti. Alle må komme.")
    assert first == "Møtet er 12. mars 2024 klokken ti."


def test_fr19_hyphen_at_line_break_is_joined_and_bullets_split() -> None:
    assert split_sentences("Et bruks-\nområde er stort.") == ["Et bruksområde er stort."]
    assert split_sentences("Liste:\n- første punkt her\n- andre punkt her") == [
        "Liste:",
        "- første punkt her",
        "- andre punkt her",
    ]


def test_fr19_blank_paragraphs_do_not_run_together() -> None:
    assert split_sentences("Overskrift uten punktum\n\nEn vanlig setning her.") == [
        "Overskrift uten punktum",
        "En vanlig setning her.",
    ]


def test_fr19_constants_are_the_documented_starting_values() -> None:
    assert (rules.MIN_SENTENCE_WORDS, rules.MAX_SENTENCE_WORDS) == (8, 30)
    assert (rules.RELAXED_MIN_WORDS, rules.RELAXED_MAX_WORDS, rules.RELAX_BELOW) == (5, 40, 10)
    assert rules.MIN_ANSWER_LETTERS == 4
    assert (rules.FREQUENT_MIN, rules.FREQUENT_MAX) == (2, 6)
    assert rules.MAX_LENGTH_DIFFERENCE == 3
    assert rules.BLANK == "_____"


def test_fr19_too_short_and_too_long_sentences_are_skipped_when_enough_remain() -> None:
    short = "Kort setning her nå."
    long = " ".join(["Denne setningen har altfor mange ord"] * 6) + " Slutt."
    items = gen(f"{FILLER} {short} {long}")
    assert items
    assert all(8 <= len(i.quote.split()) <= 30 for i in items)


def test_fr19_limits_relax_when_fewer_than_10_sentences_remain_but_never_past_40() -> None:
    half_filler = FILLER[: FILLER.index("Studentene bruker")]  # five sentences
    five = "Studentene leser pensum nøye hver vår."
    forty = "Ord " * 34 + "studentene leser pensum nøye hver vår."
    forty_one = "Ord " * 35 + "studentene leser pensum nøye hver vår."
    quotes = {i.quote for i in gen(f"{half_filler} {five} {forty} {forty_one}")}
    assert five in quotes
    assert forty in quotes
    assert forty_one not in quotes


@pytest.mark.parametrize(
    "weak",
    [
        "Dette er en setning som peker bakover i teksten vår her.",
        "This is a sentence that points back to the earlier text here.",
        "Se mer informasjon på https://example.org/side for alle detaljer her.",
        "Kontakt oss på post@example.com for alle spørsmål om emnet her.",
        "Kilde 12, 2019, s. 45–67, 120 / 33 / 4, 2021, 88, 90, 91, 92, 93.",
    ],
)
def test_fr19_back_pointing_links_and_reference_lines_are_skipped(weak: str) -> None:
    items = gen(f"{FILLER} {weak}")
    assert items
    assert all(i.quote != weak for i in items)


def test_fr19_no_sentence_spans_two_pages() -> None:
    first = "Planeten Jorden går rundt Solen i løpet av et helt"
    second = "år og det tar akkurat 365 dager og seks timer her."
    pages = [PageText(1, FILLER + first), PageText(2, second + " " + FILLER)]
    for item in TestModeGenerator("s").generate(pages, "nb"):
        assert not ("helt" in item.quote and "år og" in item.quote)
        assert item.quote in first + FILLER or item.quote in second + FILLER


POOL = (
    "Årene 1905, 1920, 1933, 1948 og 1962 var viktige for "
    "Hydro, Vemork, Rjukan, Telemark og Tinn her."
)


def item_with(items, start: str):
    return next(i for i in items if i.quote.startswith(start))


def test_fr19_answer_is_a_number_before_a_capitalised_word_before_a_frequent_word() -> None:
    items = gen(
        f"{POOL} I 1911 bygde Norsk Hydro et kraftverk ved Vemork for kraft og kraft her. "
        "I fjor bygde Norsk Hydro et kraftverk ved Vemork for kraft og kraft her. "
        "Det bygde et kraftverk ved elven for kraft og kraft og mer her."
    )
    first = item_with(items, "I 1911")
    assert first.options[first.correct_index] == "1911"
    assert "1911" not in first.question and BLANK in first.question
    second = item_with(items, "I fjor")
    assert second.options[second.correct_index] in {"Norsk", "Hydro", "Vemork"}
    third = item_with(items, "Det bygde")
    assert third.options[third.correct_index] == "kraft"


def test_fr19_answer_is_never_a_stopword_never_short_and_never_the_first_word() -> None:
    items = gen(f"{FILLER}")
    for item in items:
        answer = item.options[item.correct_index]
        assert len(answer) >= 4 and answer.casefold() not in rules.STOPWORDS
        assert not item.question.startswith(BLANK)
    # Only stopwords and short words besides the first word: no item.
    assert gen("Studentene var ikke der med oss og de hadde det da her ute nå.") == []


def test_fr19_every_occurrence_is_blanked_with_one_fixed_width_blank() -> None:
    items = gen(f"{POOL} Vi tok Bergen først og så Bergen igjen før vi reiste fra Bergen hjem.")
    item = item_with(items, "Vi tok Bergen")
    answer = item.options[item.correct_index]
    assert answer == "Bergen"
    assert item.question.count(BLANK) == 3
    assert not re.search(answer, item.question, re.IGNORECASE)
    assert set(re.findall(r"_+", item.question)) == {BLANK}


def test_fr19_an_answer_word_is_used_at_most_once_per_set() -> None:
    answers = [i.options[i.correct_index].casefold() for i in gen(FILLER * 2)]
    assert len(answers) == len(set(answers))


def test_fr19_wrong_options_are_other_words_of_the_same_kind_length_and_case() -> None:
    items = gen(f"{FILLER} Året 1911 og året 1999 og året 2005 ble viktige for Norsk Hydro her.")
    assert items
    for item in items:
        answer = item.options[item.correct_index]
        wrong = [o for i, o in enumerate(item.options) if i != item.correct_index]
        sentence_words = {w.casefold() for w in item.quote.split()}
        for option in wrong:
            assert abs(len(option) - len(answer)) <= 3
            assert option.isdigit() == answer.isdigit()
            assert option.isupper() == answer.isupper() and option.islower() == answer.islower()
            assert option.casefold() not in sentence_words
        assert len({o.casefold() for o in item.options}) == 3


def test_fr19_wrong_options_prefer_the_same_ending() -> None:
    text = (
        "Biblioteket eier mange bøker og mange tidsskrifter her. "
        "Studentene låner bøker fra biblioteket hver dag her. "
        "Forfatterne skriver bøker og artikler om emnet her. "
        "Lærerne vurderer elevene nøye hver eneste uke her. "
        "Elevene leser tidsskrifter og avisene hver dag her. "
        "Bibliotekarene hjelper lånerne med bøkene sine her."
    )
    # "Studentene": the endings -ene and -er are in the notes; at least two same-ending words exist.
    for item in gen(text):
        answer = item.options[item.correct_index]
        ending = next((e for e in rules.PREFERRED_ENDINGS if answer.endswith(e)), None)
        if ending == "ene":
            wrong = [o for i, o in enumerate(item.options) if i != item.correct_index]
            assert all(o.endswith("ene") for o in wrong)


def test_fr19_a_sentence_without_two_possible_wrong_options_gives_no_item() -> None:
    assert gen("Kjemi handler om stoffer og stoffer endrer seg ved oppvarming her.") == []


def test_fr19_candidates_are_spread_round_robin_over_the_pages() -> None:
    names = [
        ["Trondheim", "Stavanger", "Fredrikstad"],
        ["Haugesund", "Sandefjord", "Lillehammer"],
        ["Hammerfest", "Kongsberg", "Mosjøen"],
    ]
    # Each sentence differs in its second half, so the checker does not see repeated questions.
    waters = iter("kysten fjorden elven sjøen dalen fjellet sletten vannet skogen".split())
    pages = [
        PageText(
            n + 1, " ".join(f"Byen {c} ligger ved {next(waters)} og har gamle hus." for c in cs)
        )
        for n, cs in enumerate(names)
    ]
    items = TestModeGenerator("s").generate(pages, "nb")
    owner = {c: n + 1 for n, cs in enumerate(names) for c in cs}
    order = [owner[next(c for c in owner if c in i.quote)] for i in items]
    assert order[:6] == [1, 2, 3, 1, 2, 3]
    # After the checker, every item has its own page number.
    result = make_items(pages, "nb", seed_for(pages))
    assert {i.page_no for i in result.items} == {1, 2, 3}


def test_fr19_ordering_and_choices_are_deterministic_and_come_from_the_seed() -> None:
    first = gen(FILLER, "seed-a")
    assert first == gen(FILLER, "seed-a")
    assert first != gen(FILLER, "seed-b")


def test_fr19_the_generator_does_not_order_options_the_checker_does() -> None:
    assert all(i.correct_index == 0 and i.page_no is None for i in gen(FILLER))
    result = make_items([PageText(None, FILLER)], "nb", "seed")
    assert any(i.correct_index != 0 for i in result.items)


def test_fr19_answer_is_blanked_inside_a_hyphenated_compound_or_the_item_is_skipped() -> None:
    items = gen(
        f"{POOL} Besøk i Oslo-området viser at Oslo er stor og at Vemork ligger langt unna her."
    )
    for item in items:
        answer = item.options[item.correct_index]
        assert not re.search(rf"(?<!\w){re.escape(answer)}(?!\w)", item.question, re.IGNORECASE)


def test_fr19_a_long_text_of_non_splitting_dots_is_fast() -> None:
    import time

    text = "ordet. ord. " * 7500
    started = time.monotonic()
    gen(text)
    assert time.monotonic() - started < 5


def test_fr17_make_items_returns_exactly_what_the_checker_returns(monkeypatch) -> None:
    from app.modules.generation import service
    from app.modules.generation.types import CandidateItem

    sentinel = [CandidateItem("q", ["a", "b", "c"], 0, "x")]
    monkeypatch.setattr(service.checker, "check", lambda candidates, pages, seed: sentinel)
    assert make_items([PageText(None, FILLER)], "nb", "seed").items == sentinel
