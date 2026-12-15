"""Own data only (Story 1.5): FR-4, AD-10, with the two-student fixture."""

from tests.conftest import TwoStudents


def test_fr4_each_student_gets_only_their_own_username_from_me(
    two_students: TwoStudents,
) -> None:
    for student in (two_students.a, two_students.b):
        response = student.client.get("/api/me")
        assert response.status_code == 200
        assert response.json()["username"] == student.username

    me_a = two_students.a.client.get("/api/me").json()
    me_b = two_students.b.client.get("/api/me").json()
    assert me_a["id"] != me_b["id"]


def test_fr4_the_two_students_have_separate_sessions(two_students: TwoStudents) -> None:
    a, b = two_students.a, two_students.b
    assert a.client.cookies.get("session") != b.client.cookies.get("session")

    # A logs out; B stays logged in as B.
    assert a.client.post("/api/auth/logout").status_code == 204
    assert a.client.get("/api/me").status_code == 401
    response = b.client.get("/api/me")
    assert response.status_code == 200
    assert response.json()["username"] == b.username

