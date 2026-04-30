import os
import tempfile


def get_file_extension(filename: str | None) -> str:
    return os.path.splitext(filename or "")[1] or ".jpg"


def save_temp_image(content: bytes, file_ext: str) -> str:
    with tempfile.NamedTemporaryFile(suffix=file_ext, delete=False) as tmp:
        tmp.write(content)
        return tmp.name


def remove_file_if_exists(path: str) -> None:
    if os.path.exists(path):
        os.remove(path)
