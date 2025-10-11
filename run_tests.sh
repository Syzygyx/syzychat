#!/bin/bash
# Run all syzychat tests

echo "Running syzychat tests..."
python -m unittest discover -s tests -p "test_*.py" -v

exit $?
