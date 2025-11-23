"""
Demo script to showcase the categorical encoding functionality.
This script demonstrates the feature encoder with various data types.
"""

import pandas as pd
import numpy as np
from app.utils.feature_encoder import FeatureEncoder, encode_dataframe_for_clustering


def create_sample_data():
    """Create sample data with mixed categorical and numeric features."""
    np.random.seed(42)
    
    data = {
        # Numeric columns
        'Age': np.random.randint(18, 80, 100),
        'Salary': np.random.randint(20000, 150000, 100),
        'Years_Experience': np.random.randint(0, 40, 100),
        
        # Categorical with few categories (for label encoding)
        'Gender': np.random.choice(['Male', 'Female'], 100),
        'Department': np.random.choice(['Sales', 'Marketing', 'IT', 'HR', 'Finance'], 100),
        'Education': np.random.choice(['High School', 'Bachelor', 'Master', 'PhD'], 100),
        
        # Categorical with many categories (for one-hot encoding)
        'City': np.random.choice([
            'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix',
            'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose',
            'Austin', 'Jacksonville', 'Denver', 'Seattle', 'Boston',
            'Miami', 'Atlanta', 'Portland'
        ], 100),
        'Product_Category': np.random.choice([
            'Electronics', 'Clothing', 'Food', 'Home', 'Sports', 'Books',
            'Toys', 'Beauty', 'Furniture', 'Garden', 'Tools', 'Pet',
            'Music', 'Movies', 'Games', 'Art'
        ], 100)
    }
    
    return pd.DataFrame(data)


def demonstrate_encoding():
    """Demonstrate the encoding process."""
    
    print("=" * 80)
    print("CATEGORICAL FEATURE ENCODING FOR CLUSTERING")
    print("=" * 80)
    print()
    
    # Create sample data
    print("1️⃣  CREATING SAMPLE DATA")
    print("-" * 80)
    df = create_sample_data()
    print(f"Created DataFrame with {df.shape[0]} rows and {df.shape[1]} columns")
    print()
    print("Sample data (first 5 rows):")
    print(df.head())
    print()
    
    # Show data types
    print("2️⃣  DATA TYPES ANALYSIS")
    print("-" * 80)
    print(df.dtypes)
    print()
    
    # Analyze features
    print("3️⃣  ANALYZING CATEGORICAL FEATURES")
    print("-" * 80)
    encoder = FeatureEncoder(max_categories_label_encoding=10)
    analysis = encoder.analyze(df)
    
    for col, info in analysis.items():
        print(f"Column: {col}")
        print(f"  Type: {info['type']}")
        if info['type'] == 'numeric':
            print(f"  → Keep as numeric ({info['unique_values']} unique values)")
        else:
            print(f"  Unique values: {info['unique_values']}")
            print(f"  Encoding: {info['encoding']}")
            if info['encoding'] == 'label_encoding':
                print(f"  → Map categories to integers: {info['categories']}")
            else:
                print(f"  → Create binary columns (one-hot)")
                print(f"     Categories: {info['categories'][:5]}{'...' if len(info['categories']) > 5 else ''}")
        print()
    
    # Encode data
    print("4️⃣  ENCODING DATA")
    print("-" * 80)
    encoded_df, mapping_dict, summary = encode_dataframe_for_clustering(df, max_categories=10)
    
    print(f"Original shape: {df.shape}")
    print(f"Encoded shape: {encoded_df.shape}")
    print(f"Encoding summary:")
    print(f"  • Total columns: {summary['total_columns']}")
    print(f"  • Numeric columns: {summary['numeric_columns']}")
    print(f"  • Label encoded columns: {summary['label_encoded_columns']}")
    print(f"  • One-hot encoded columns: {summary['one_hot_encoded_columns']}")
    print(f"  • Total features after encoding: {summary['total_features_after_ohe']}")
    print()
    
    # Show mapping
    print("5️⃣  ENCODING MAPPINGS")
    print("-" * 80)
    for col, mapping in mapping_dict.items():
        print(f"Column: {col}")
        if isinstance(mapping, dict) and len(mapping) <= 10:
            for cat, code in mapping.items():
                print(f"  {cat} → {code}")
        elif isinstance(mapping, dict):
            items = list(mapping.items())[:5]
            for cat, code in items:
                print(f"  {cat} → {code}")
            print(f"  ... and {len(mapping) - 5} more categories")
        print()
    
    # Show encoded data
    print("6️⃣  ENCODED DATA (first 5 rows)")
    print("-" * 80)
    print(encoded_df.head())
    print()
    print(f"Encoded columns: {list(encoded_df.columns)}")
    print()
    
    # Show data types after encoding
    print("7️⃣  ENCODED DATA TYPES")
    print("-" * 80)
    print(encoded_df.dtypes)
    print()
    
    print("=" * 80)
    print("✅ ENCODING COMPLETE - All data ready for K-Means clustering!")
    print("=" * 80)
    
    return df, encoded_df, mapping_dict


def demonstrate_transform():
    """Demonstrate encoding new data using fitted encoder."""
    
    print("\n")
    print("=" * 80)
    print("TRANSFORMING NEW DATA WITH FITTED ENCODER")
    print("=" * 80)
    print()
    
    # Create sample data and fit encoder
    df_train = create_sample_data()
    encoder = FeatureEncoder(max_categories_label_encoding=10)
    df_train_encoded, _ = encoder.fit_transform(df_train)
    
    print("Created and fitted encoder on training data")
    print(f"Training shape: {df_train.shape} → {df_train_encoded.shape}")
    print()
    
    # Create new data
    print("Creating new data to transform...")
    df_new = create_sample_data()
    
    # Transform new data
    df_new_encoded = encoder.transform(df_new)
    
    print(f"New data shape: {df_new.shape} → {df_new_encoded.shape}")
    print()
    print("Original new data (first 3 rows):")
    print(df_new.head(3))
    print()
    print("Transformed new data (first 3 rows):")
    print(df_new_encoded.head(3))
    print()
    
    print("✅ New data successfully transformed using fitted encoder!")
    print("=" * 80)


if __name__ == "__main__":
    # Run demonstrations
    df_original, df_encoded, mappings = demonstrate_encoding()
    demonstrate_transform()
