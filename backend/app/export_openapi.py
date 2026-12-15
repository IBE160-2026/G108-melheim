"""Export the OpenAPI schema without a running server.

    python -m app.export_openapi path/to/openapi.json

With no path the schema is printed. The frontend turns the file into
`src/lib/api/schema.d.ts` with `npm run gen:api`.
"""

import json
import sys
from pathlib import Path

from app.main import create_app


def render_openapi() -> str:
    return json.dumps(create_app().openapi(), indent=2, ensure_ascii=False) + "\n"


def main(argv: list[str]) -> None:
    text = render_openapi()
    if len(argv) > 1:
        Path(argv[1]).write_text(text, encoding="utf-8")
    else:
        sys.stdout.write(text)


if __name__ == "__main__":
    main(sys.argv)
