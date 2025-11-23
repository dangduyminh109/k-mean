"""
Feature encoding utility for converting categorical features to numerical format.
Supports both Label Encoding and One-Hot Encoding based on cardinality.
"""

import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder
from typing import Tuple, Dict, List, Any


class FeatureEncoder:
    """
    Encodes categorical features in a DataFrame for clustering purposes.
    
    Strategy:
    - Numeric columns: Keep as-is
    - Categorical columns with <= 10 unique values: Label Encoding
    - Categorical columns with > 10 unique values: One-Hot Encoding
    """
    
    def __init__(self, max_categories_label_encoding: int = 10):
        """
        Initialize the encoder.
        
        Args:
            max_categories_label_encoding: Max categories for label encoding.
                                          Above this, use one-hot encoding.
        """
        self.max_categories_label_encoding = max_categories_label_encoding
        self.label_encoders = {}  # Store label encoders for each column
        self.mapping_dict = {}    # Store mapping for each column
        self.encoded_columns = {} # Track which columns were encoded and how
        self.ohe_columns = []     # Track one-hot encoded columns
        self.original_dtypes = {} # Store original data types
        
    def analyze(self, df: pd.DataFrame) -> Dict[str, Any]:
        """
        Analyze the DataFrame to determine encoding strategy for each column.
        
        Args:
            df: Input DataFrame
            
        Returns:
            Dictionary with analysis for each column
        """
        analysis = {}
        
        for col in df.columns:
            col_dtype = df[col].dtype
            self.original_dtypes[col] = col_dtype
            
            if pd.api.types.is_numeric_dtype(col_dtype):
                analysis[col] = {
                    'type': 'numeric',
                    'encoding': 'keep_as_is',
                    'unique_values': df[col].nunique(),
                    'categories': None
                }
            else:
                unique_values = df[col].nunique()
                categories = df[col].unique().tolist()
                
                if unique_values <= self.max_categories_label_encoding:
                    encoding_type = 'label_encoding'
                else:
                    encoding_type = 'one_hot_encoding'
                
                analysis[col] = {
                    'type': 'categorical',
                    'encoding': encoding_type,
                    'unique_values': unique_values,
                    'categories': categories
                }
        
        return analysis
    
    def fit_transform(self, df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """
        Fit encoder on data and transform it.
        
        Args:
            df: Input DataFrame with mixed data types
            
        Returns:
            Tuple of (encoded_df, mapping_dict)
        """
        df = df.copy()
        analysis = self.analyze(df)
        
        encoded_df = df.copy()
        mapping_dict = {}
        
        for col in df.columns:
            col_analysis = analysis[col]
            
            if col_analysis['type'] == 'numeric':
                # Keep numeric columns as-is
                self.encoded_columns[col] = {
                    'encoding': 'numeric',
                    'mapping': None
                }
                continue
            
            if col_analysis['encoding'] == 'label_encoding':
                # Apply Label Encoding
                le = LabelEncoder()
                encoded_values = le.fit_transform(df[col].astype(str))
                encoded_df[col] = encoded_values
                
                # Create mapping dictionary
                col_mapping = dict(zip(le.classes_, le.transform(le.classes_)))
                mapping_dict[col] = col_mapping
                
                # Store encoder and encoded columns info
                self.label_encoders[col] = le
                self.encoded_columns[col] = {
                    'encoding': 'label_encoding',
                    'mapping': col_mapping,
                    'categories': le.classes_.tolist()
                }
                
            elif col_analysis['encoding'] == 'one_hot_encoding':
                # Apply One-Hot Encoding
                ohe_df = pd.get_dummies(df[col], prefix=col, dtype=int)
                encoded_df = pd.concat([encoded_df.drop(col, axis=1), ohe_df], axis=1)
                
                # Create mapping dictionary (showing which category maps to which columns)
                col_categories = df[col].unique().tolist()
                ohe_columns_list = ohe_df.columns.tolist()
                col_mapping = {}
                for cat in col_categories:
                    col_name = f"{col}_{cat}"
                    if col_name in ohe_columns_list:
                        col_mapping[cat] = col_name
                
                mapping_dict[col] = col_mapping
                
                # Store info about one-hot encoded columns
                self.encoded_columns[col] = {
                    'encoding': 'one_hot_encoding',
                    'mapping': col_mapping,
                    'categories': col_categories,
                    'ohe_columns': ohe_columns_list
                }
                self.ohe_columns.extend(ohe_columns_list)
        
        self.mapping_dict = mapping_dict
        return encoded_df, mapping_dict
    
    def transform(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Transform new data using fitted encoder.
        
        Args:
            df: New DataFrame to transform
            
        Returns:
            Transformed DataFrame
        """
        df = df.copy()
        encoded_df = df.copy()
        
        for col in df.columns:
            if col not in self.encoded_columns:
                continue
            
            col_info = self.encoded_columns[col]
            
            if col_info['encoding'] == 'numeric':
                continue
            
            elif col_info['encoding'] == 'label_encoding':
                if col in self.label_encoders:
                    le = self.label_encoders[col]
                    encoded_df[col] = le.transform(df[col].astype(str))
            
            elif col_info['encoding'] == 'one_hot_encoding':
                ohe_df = pd.get_dummies(df[col], prefix=col, dtype=int)
                # Ensure all columns from training are present
                for ohe_col in col_info['ohe_columns']:
                    if ohe_col not in ohe_df.columns:
                        ohe_df[ohe_col] = 0
                # Keep only columns from training
                ohe_df = ohe_df[col_info['ohe_columns']]
                encoded_df = pd.concat([encoded_df.drop(col, axis=1), ohe_df], axis=1)
        
        return encoded_df
    
    def get_summary(self) -> Dict[str, Any]:
        """
        Get a summary of the encoding process.
        
        Returns:
            Dictionary with encoding summary
        """
        summary = {
            'total_columns': len(self.encoded_columns),
            'numeric_columns': sum(1 for info in self.encoded_columns.values() 
                                   if info['encoding'] == 'numeric'),
            'label_encoded_columns': sum(1 for info in self.encoded_columns.values() 
                                        if info['encoding'] == 'label_encoding'),
            'one_hot_encoded_columns': sum(1 for info in self.encoded_columns.values() 
                                          if info['encoding'] == 'one_hot_encoding'),
            'total_features_after_ohe': None  # Will be calculated
        }
        
        return summary


def encode_dataframe_for_clustering(df: pd.DataFrame, 
                                    max_categories: int = 10) -> Tuple[pd.DataFrame, Dict[str, Any], Dict[str, Any]]:
    """
    Main function to encode a DataFrame for clustering.
    
    Args:
        df: Input DataFrame
        max_categories: Max unique values for label encoding (default: 10)
        
    Returns:
        Tuple of (encoded_df, mapping_dict, summary)
    """
    encoder = FeatureEncoder(max_categories_label_encoding=max_categories)
    encoded_df, mapping_dict = encoder.fit_transform(df)
    summary = encoder.get_summary()
    summary['total_features_after_ohe'] = encoded_df.shape[1]
    
    return encoded_df, mapping_dict, summary
