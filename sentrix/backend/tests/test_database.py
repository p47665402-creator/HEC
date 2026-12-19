from sqlalchemy.engine import make_url

from app.core.config import Settings


def test_database_url_uses_postgresql() -> None:
    settings = Settings(
        _env_file=None,
        database_url='postgresql+psycopg://sentrix@127.0.0.1:5432/sentrix',
    )

    url = make_url(settings.database_url)

    assert url.drivername == 'postgresql+psycopg'
    assert url.host == '127.0.0.1'
    assert url.database == 'sentrix'
