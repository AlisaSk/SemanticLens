from scripts.swagger import build_docs_url, build_health_url, wait_until_ready


class FakeClock:
    def __init__(self) -> None:
        self.now = 0.0

    def monotonic(self) -> float:
        return self.now

    def sleep(self, seconds: float) -> None:
        self.now += seconds


def test_urls_point_to_the_api_prefix_on_the_given_port() -> None:
    assert build_docs_url(8123) == "http://localhost:8123/api/docs"
    assert build_health_url(8123) == "http://localhost:8123/api/health"


def test_returns_true_as_soon_as_the_backend_is_ready() -> None:
    clock = FakeClock()
    answers = iter([False, False, True])

    is_ready = wait_until_ready(
        lambda: next(answers),
        lambda: False,
        timeout_seconds=10,
        poll_seconds=0.5,
        sleep=clock.sleep,
        monotonic=clock.monotonic,
    )

    assert is_ready is True
    assert clock.now == 1.0


def test_gives_up_after_the_timeout() -> None:
    clock = FakeClock()

    is_ready = wait_until_ready(
        lambda: False,
        lambda: False,
        timeout_seconds=3,
        poll_seconds=1,
        sleep=clock.sleep,
        monotonic=clock.monotonic,
    )

    assert is_ready is False
    assert clock.now >= 3


def test_stops_waiting_when_the_server_process_died() -> None:
    clock = FakeClock()

    is_ready = wait_until_ready(
        lambda: False,
        lambda: True,
        timeout_seconds=30,
        poll_seconds=1,
        sleep=clock.sleep,
        monotonic=clock.monotonic,
    )

    assert is_ready is False
    assert clock.now == 0.0
