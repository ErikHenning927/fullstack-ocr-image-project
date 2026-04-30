import pyodbc
from db.session import get_db_connection


def save_serial_data(extracted_data: dict, image: bytes | None = None) -> bool:
    conn = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        query = """
        INSERT INTO serial_data (
            brand, product_name, model, voltage_v, power_w, 
            frequency_hz, registration_code, serial_number, 
            country_of_origin, image
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """

        params = (
            extracted_data.get("brand"),
            extracted_data.get("product_name"),
            extracted_data.get("model"),
            extracted_data.get("voltage_v"),
            extracted_data.get("power_w"),
            extracted_data.get("frequency_hz"),
            extracted_data.get("registration_code"),
            extracted_data.get("serial_number"),
            extracted_data.get("country_of_origin"),
            pyodbc.Binary(image) if image else None
        )

        cursor.execute(query, params)
        conn.commit()
        return True
    except Exception as e:
        print(f"Erro ao salvar serial_data via pyodbc: {e}")
        if conn:
            conn.rollback()
        return False
    finally:
        if conn:
            conn.close()
