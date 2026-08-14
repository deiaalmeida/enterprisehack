import os

from daytona import Daytona, DaytonaConfig
from dotenv import load_dotenv


def main() -> int:
    load_dotenv()
    api_key = os.getenv("DAYTONA_API_KEY")
    if not api_key:
        print("Error: DAYTONA_API_KEY is missing")
        return 1

    daytona = Daytona(DaytonaConfig(api_key=api_key))
    sandbox = daytona.create()
    print("Sandbox created")

    try:
        response = sandbox.process.code_run('print("Hello World from code!")')
        if response.exit_code != 0:
            print(f"Error: {response.exit_code} {response.result}")
            return response.exit_code

        print(response.result)
        return 0
    finally:
        daytona.delete(sandbox)
        print("Sandbox deleted")


if __name__ == "__main__":
    raise SystemExit(main())
