import mysql.connector
from mysql.connector import Error
from config import Config
import json
from datetime import datetime, timedelta

def convert_to_serializable(obj):
    """Convert non-serializable objects to serializable format"""
    if isinstance(obj, (datetime, timedelta)):
        return str(obj)
    elif isinstance(obj, list):
        return [convert_to_serializable(item) for item in obj]
    elif isinstance(obj, dict):
        return {key: convert_to_serializable(value) for key, value in obj.items()}
    return obj

class Database:
    def __init__(self):
        self.config = {
            'host': Config.DB_HOST,
            'port': Config.DB_PORT,
            'user': Config.DB_USER,
            'password': Config.DB_PASSWORD,
            'database': Config.DB_NAME,
            'autocommit': True
        }
    
    def get_connection(self):
        """Create and return a database connection"""
        try:
            connection = mysql.connector.connect(**self.config)
            return connection
        except Error as e:
            print(f"Error connecting to MySQL: {e}")
            return None
    
    def execute_query(self, query, params=None, fetch=False, fetch_one=False):
        """Execute a query with optional parameters"""
        connection = self.get_connection()
        if not connection:
            return None
        
        try:
            cursor = connection.cursor(dictionary=True)
            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)
            
            if fetch:
                result = cursor.fetchall()
                if result:
                    result = convert_to_serializable(result)
            elif fetch_one:
                result = cursor.fetchone()
                if result:
                    result = convert_to_serializable(result)
            else:
                result = cursor.rowcount
            
            connection.commit()
            return result
        except Error as e:
            print(f"Error executing query: {e}")
            connection.rollback()
            return None
        finally:
            cursor.close()
            connection.close()
    
    def insert(self, table, data):
        """Insert a record into a table"""
        columns = ', '.join(data.keys())
        placeholders = ', '.join(['%s'] * len(data))
        query = f"INSERT INTO {table} ({columns}) VALUES ({placeholders})"
        values = tuple(data.values())
        
        return self.execute_query(query, values)
    
    def select_all(self, table):
        """Select all records from a table"""
        query = f"SELECT * FROM {table}"
        result = self.execute_query(query, fetch=True)
        if result:
            return convert_to_serializable(result)
        return result
    
    def select_by_id(self, table, id_column, id_value):
        """Select a record by ID"""
        query = f"SELECT * FROM {table} WHERE {id_column} = %s"
        result = self.execute_query(query, (id_value,), fetch_one=True)
        if result:
            return convert_to_serializable(result)
        return result
    
    def update(self, table, data, where_clause, where_values):
        """Update records in a table"""
        set_clause = ', '.join([f"{k} = %s" for k in data.keys()])
        query = f"UPDATE {table} SET {set_clause} WHERE {where_clause}"
        values = tuple(list(data.values()) + list(where_values))
        
        return self.execute_query(query, values)
    
    def delete(self, table, where_clause, where_values):
        """Delete records from a table"""
        query = f"DELETE FROM {table} WHERE {where_clause}"
        return self.execute_query(query, where_values)

# Global database instance
db = Database()
