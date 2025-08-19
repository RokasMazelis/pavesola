import os
import sys

def rename_webp_images(base_dir):
    if not os.path.isdir(base_dir):
        # print(f"Error: Directory '{base_dir}' does not exist.")
        sys.exit(1)
    
    for root, _, files in os.walk(base_dir):
        counter = 1  # Reset counter for each subfolder
        webp_files = sorted([f for f in files if f.endswith(".webp")])
        
        for file in webp_files:
            old_path = os.path.join(root, file)
            new_path = os.path.join(root, str(counter)+".webp")
            os.rename(old_path, new_path)
            # print(f"Renamed: {old_path} -> {new_path}")
            counter += 1

if __name__ == "__main__":
    rename_webp_images("/Users/jstankaitis/Downloads/pavesola/public/generic/")
