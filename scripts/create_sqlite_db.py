#!/usr/bin/env python3
"""Create SQLite database from food toxins JSON data."""

import json
import sqlite3
import os

def create_database():
    db_path = os.path.join(os.path.dirname(__file__), '..', 'db', 'food_toxins.db')
    json_path = os.path.join(os.path.dirname(__file__), '..', 'db', 'food_toxins.json')

    # Load JSON data
    with open(json_path, 'r') as f:
        data = json.load(f)

    # Create/connect to database
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Create tables
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS toxin_types (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            unit TEXT NOT NULL,
            health_effects TEXT
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS categories (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            toxin_tested TEXT NOT NULL,
            source_url TEXT,
            FOREIGN KEY (toxin_tested) REFERENCES toxin_types(id)
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS products (
            id TEXT PRIMARY KEY,
            brand TEXT NOT NULL,
            product_name TEXT NOT NULL,
            category TEXT NOT NULL,
            toxin_type TEXT NOT NULL,
            toxin_level_ppb REAL,
            detected INTEGER NOT NULL,
            child_limit_per_year TEXT,
            adult_limit_per_year TEXT,
            image_url TEXT,
            local_image TEXT,
            FOREIGN KEY (category) REFERENCES categories(id),
            FOREIGN KEY (toxin_type) REFERENCES toxin_types(id)
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS pdf_reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            url TEXT NOT NULL,
            description TEXT
        )
    ''')

    # Insert toxin types
    for toxin in data['toxin_types']:
        cursor.execute('''
            INSERT OR REPLACE INTO toxin_types (id, name, unit, health_effects)
            VALUES (?, ?, ?, ?)
        ''', (toxin['id'], toxin['name'], toxin['unit'], toxin['health_effects']))

    # Insert categories
    for cat in data['categories']:
        cursor.execute('''
            INSERT OR REPLACE INTO categories (id, name, toxin_tested, source_url)
            VALUES (?, ?, ?, ?)
        ''', (cat['id'], cat['name'], cat['toxin_tested'], cat['source_url']))

    # Insert bread products
    for product in data['products']['bread']:
        cursor.execute('''
            INSERT OR REPLACE INTO products
            (id, brand, product_name, category, toxin_type, toxin_level_ppb, detected,
             child_limit_per_year, adult_limit_per_year, image_url, local_image)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            product['id'], product['brand'], product['product_name'],
            product['category'], product['toxin_type'], product['toxin_level_ppb'],
            1 if product['detected'] else 0, None, None,
            product['image_url'], product['local_image']
        ))

    # Insert candy products
    for product in data['products']['candy']:
        cursor.execute('''
            INSERT OR REPLACE INTO products
            (id, brand, product_name, category, toxin_type, toxin_level_ppb, detected,
             child_limit_per_year, adult_limit_per_year, image_url, local_image)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            product['id'], product['brand'], product['product_name'],
            product['category'], product['toxin_type'], product['toxin_level_ppb'],
            1 if product['detected'] else 0,
            product.get('child_limit_per_year'), product.get('adult_limit_per_year'),
            product['image_url'], product['local_image']
        ))

    # Insert PDF reports
    for report in data['pdf_reports']:
        cursor.execute('''
            INSERT OR REPLACE INTO pdf_reports (name, url, description)
            VALUES (?, ?, ?)
        ''', (report['name'], report['url'], report['description']))

    conn.commit()
    conn.close()

    print(f"Database created at: {db_path}")
    print("Tables: toxin_types, categories, products, pdf_reports")

if __name__ == '__main__':
    create_database()
