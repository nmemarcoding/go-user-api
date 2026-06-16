#!/bin/bash

NEW_LINE="- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with \`go run main.go\` from the \`backend/\` directory."

count=0
for file in FE-*.md; do
    if [ -f "$file" ]; then
        # Check if the file contains "## Browser Testing Rule"
        if grep -q "^## Browser Testing Rule$" "$file"; then
            # Use sed to insert the new line after the "## Browser Testing Rule" header
            sed -i '' "/^## Browser Testing Rule$/a\\
$NEW_LINE
" "$file"
            count=$((count + 1))
        fi
    fi
done

echo "Updated $count files"
