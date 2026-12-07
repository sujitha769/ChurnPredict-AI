import pymysql
from getpass import getpass

connection = pymysql.connect(
    host="localhost",
    port=3306,
    user="root",
    password=getpass("Enter MySQL password: ")
)

cursor = connection.cursor()

cursor.execute("CREATE DATABASE IF NOT EXISTS churn_db")

cursor.execute("SHOW DATABASES")

for database in cursor.fetchall():
    print(database[0])

cursor.close()
connection.close()

print("Database created successfully")