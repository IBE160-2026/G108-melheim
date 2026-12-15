"""Story 3.4: counting days, the streak and the last seven days (FR-26, FR-27, FR-28, FR-29, FR-4).

The clock is frozen. Times are written in UTC; Oslo is UTC+1 in winter and UTC+2 in summer.
In December 2026 Monday is the 14th.
"""

from datetime import UTC, date, datetime, timedelta

import pytest
from sqlalchemy import Engine

from app.modules.progress.service import streak_of
from tests.conftest import FakeClock, Student, TwoStudents
from tests.test_practice_completions import body, url
from tests.test_practice_quiz import answers, quiz
from tests.test_study_sets_list_delete import make


def at(year: int, month: int, day: int, hour: int, minute: int = 0) -> datetime:
    return datetime(year, month, day, hour, minute, tzinfo=UTC)


def complete(student: Student, set_id: str, clock: FakeClock, moment: datetime) -> None:
    clock.set(moment)
    assert student.client.post(url(set_id), json=body()).status_code == 200


def progress(student: Student, clock: FakeClock, moment: datetime) -> dict:
    clock.set(moment)
    response = student.client.get("/api/progress")
    assert response.status_code == 200
    return response.json()


# Winter Oslo times on Mon 14, Tue 15, Wed 16, Thu 17 December 2026 (UTC+1).
MON = at(2026, 12, 14, 10)
TUE = at(2026, 12, 15, 10)
THU = at(2026, 12, 17, 10)


def test_fr27_mon_tue_checked_tue_2100_gives_2(
    two_students: TwoStudents, fake_clock: FakeClock
) -> None:
    a = two_students.a
    set_id = make(a.client, "Biologi")
    complete(a, set_id, fake_clock, MON)
    complete(a, set_id, fake_clock, TUE)
    result = progress(a, fake_clock, at(2026, 12, 15, 20))  # Tue 21:00
    assert (result["streak"], result["today_counted"]) == (2, True)


def test_fr27_mon_tue_checked_wed_0800_still_2_and_today_not_counted(
    two_students: TwoStudents, fake_clock: FakeClock
) -> None:
    a = two_students.a
    set_id = make(a.client, "Biologi")
    complete(a, set_id, fake_clock, MON)
    complete(a, set_id, fake_clock, TUE)
    result = progress(a, fake_clock, at(2026, 12, 16, 7))  # Wed 08:00
    assert (result["streak"], result["today_counted"]) == (2, False)


def test_fr27_mon_tue_checked_thu_0800_gives_0(
    two_students: TwoStudents, fake_clock: FakeClock
) -> None:
    a = two_students.a
    set_id = make(a.client, "Biologi")
    complete(a, set_id, fake_clock, MON)
    complete(a, set_id, fake_clock, TUE)
    assert progress(a, fake_clock, at(2026, 12, 17, 7))["streak"] == 0  # Thu 08:00


def test_fr27_mon_tue_thu_checked_thu_2100_gives_1(
    two_students: TwoStudents, fake_clock: FakeClock
) -> None:
    a = two_students.a
    set_id = make(a.client, "Biologi")
    for moment in (MON, TUE, THU):
        complete(a, set_id, fake_clock, moment)
    assert progress(a, fake_clock, at(2026, 12, 17, 20))["streak"] == 1  # Thu 21:00


def test_fr27_two_quizzes_on_monday_count_once(
    two_students: TwoStudents, engine: Engine, fake_clock: FakeClock
) -> None:
    a = two_students.a
    set_id = make(a.client, "Biologi")
    for hour in (9, 20):
        fake_clock.set(at(2026, 12, 14, hour))
        assert (
            a.client.post(url(set_id), json=quiz(given=answers(engine, set_id))).status_code == 200
        )
    result = progress(a, fake_clock, at(2026, 12, 14, 21))  # Mon 22:00
    assert (result["streak"], result["today_counted"]) == (1, True)


def test_fr26_a_quiz_counts_on_the_day_it_is_completed_not_the_day_after(
    two_students: TwoStudents, engine: Engine, fake_clock: FakeClock
) -> None:
    a = two_students.a
    set_id = make(a.client, "Biologi")
    fake_clock.set(at(2026, 12, 14, 22, 59))  # Mon 23:59 Oslo
    assert a.client.post(url(set_id), json=quiz(given=answers(engine, set_id))).status_code == 200
    result = progress(a, fake_clock, at(2026, 12, 14, 23, 1))  # Tue 00:01
    assert result["streak"] == 1
    assert result["today_counted"] is False  # Tuesday has not counted yet


def test_fr27_streak_of_is_plain_date_arithmetic() -> None:
    today = date(2026, 12, 15)
    assert streak_of(set(), today) == 0
    assert streak_of({today}, today) == 1
    assert streak_of({date(2026, 12, 14)}, today) == 1  # yesterday only: today can still count
    assert streak_of({date(2026, 12, 13)}, today) == 0
    # A long run over a month and a year boundary.
    run = {date(2026, 12, 31) - timedelta(days=i) for i in range(40)}
    assert streak_of(run, date(2026, 12, 31)) == 40
    assert streak_of(run | {date(2027, 1, 2)}, date(2027, 1, 2)) == 1


@pytest.mark.parametrize(
    ("before", "after", "expected_days"),
    [
        # Summer time starts Sunday 29 March 2026: Oslo midnight is 23:00 UTC on the 28th and
        # the day after (the 29th, 23 hours long) ends at 22:00 UTC.
        (at(2026, 3, 28, 22, 59), at(2026, 3, 28, 23, 0), [date(2026, 3, 28), date(2026, 3, 29)]),
        (at(2026, 3, 29, 21, 59), at(2026, 3, 29, 22, 0), [date(2026, 3, 29), date(2026, 3, 30)]),
        # Summer time ends Sunday 25 October 2026: Oslo midnight is 22:00 UTC on the 24th.
        (
            at(2026, 10, 24, 21, 59),
            at(2026, 10, 24, 22, 0),
            [date(2026, 10, 24), date(2026, 10, 25)],
        ),
        (
            at(2026, 10, 25, 22, 59),
            at(2026, 10, 25, 23, 0),
            [date(2026, 10, 25), date(2026, 10, 26)],
        ),
    ],
)
def test_fr26_counting_days_split_at_oslo_midnight_on_summer_time_change_days(
    two_students: TwoStudents,
    fake_clock: FakeClock,
    before: datetime,
    after: datetime,
    expected_days: list[date],
) -> None:
    a = two_students.a
    fake_clock.set(before)
    set_id = make(a.client, "Biologi")
    complete(a, set_id, fake_clock, before)
    complete(a, set_id, fake_clock, after)
    result = progress(a, fake_clock, after + timedelta(minutes=5))
    counted = [d["day"] for d in result["last_7_days"] if d["counted"]]
    assert counted == [d.isoformat() for d in expected_days]
    assert result["streak"] == 2


def test_fr26_the_25_hour_day_in_october_is_one_counting_day(
    two_students: TwoStudents, fake_clock: FakeClock
) -> None:
    a = two_students.a
    fake_clock.set(at(2026, 10, 24, 22, 0))
    set_id = make(a.client, "Biologi")
    complete(a, set_id, fake_clock, at(2026, 10, 24, 22, 0))  # Oct 25 00:00 CEST
    complete(a, set_id, fake_clock, at(2026, 10, 25, 22, 59))  # Oct 25 23:59 CET
    result = progress(a, fake_clock, at(2026, 10, 25, 22, 59))
    assert result["streak"] == 1
    assert sum(d["counted"] for d in result["last_7_days"]) == 1


def test_fr28_last_7_days_run_oldest_first_with_today_last(
    two_students: TwoStudents, fake_clock: FakeClock
) -> None:
    a = two_students.a
    set_id = make(a.client, "Biologi")
    complete(a, set_id, fake_clock, at(2026, 12, 9, 10))  # Wed 9, the oldest day in the strip
    complete(a, set_id, fake_clock, at(2026, 12, 8, 10))  # Tue 8, outside the strip
    complete(a, set_id, fake_clock, at(2026, 12, 15, 10))  # today
    result = progress(a, fake_clock, at(2026, 12, 15, 12))
    days = result["last_7_days"]
    assert [d["day"] for d in days] == [f"2026-12-{n:02d}" for n in range(9, 16)]
    assert [d["counted"] for d in days] == [True, False, False, False, False, False, True]
    assert result["streak"] == 1


def test_fr28_a_new_student_has_zero_streak_and_seven_uncounted_days(
    two_students: TwoStudents, fake_clock: FakeClock
) -> None:
    result = progress(two_students.a, fake_clock, at(2026, 12, 15, 12))
    assert result["streak"] == 0
    assert len(result["last_7_days"]) == 7
    assert not any(d["counted"] for d in result["last_7_days"])


def test_fr4_streak_is_per_student(two_students: TwoStudents, fake_clock: FakeClock) -> None:
    set_id = make(two_students.a.client, "A")
    complete(two_students.a, set_id, fake_clock, at(2026, 12, 15, 10))
    assert progress(two_students.a, fake_clock, at(2026, 12, 15, 11))["streak"] == 1
    other = progress(two_students.b, fake_clock, at(2026, 12, 15, 11))
    assert (other["streak"], other["today_counted"]) == (0, False)


def test_fr29_deleting_the_set_keeps_streak_xp_and_counting_days(
    two_students: TwoStudents, engine: Engine, fake_clock: FakeClock
) -> None:
    a = two_students.a
    set_id = make(a.client, "Biologi")
    complete(a, set_id, fake_clock, MON)
    fake_clock.set(TUE)
    a.client.post(url(set_id), json=quiz(given=answers(engine, set_id, 2)))
    before = progress(a, fake_clock, at(2026, 12, 15, 12))
    assert a.client.delete(f"/api/study-sets/{set_id}").status_code == 204
    assert progress(a, fake_clock, at(2026, 12, 15, 12)) == before
    assert before["streak"] == 2
    assert before["total_xp"] == 20
