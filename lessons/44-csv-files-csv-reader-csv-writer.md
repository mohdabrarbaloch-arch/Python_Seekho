# 44. CSV Files: csv.reader & csv.writer

*Excel aur Spreadsheet Data ko Python se handle karna*

**Tier:** Tier 7:  Advanced, OOP & Files

CSV (Comma-Separated Values) spreadsheet aur tabular data ka sabse aam format hai. Python ka built-in csv module isay handle karta hai.

## Reading CSV

reader = csv.reader(f) file ki har row ko ek list ke taur par parhta hai.

> Writing CSV: writer = csv.writer(f, delimiter=',') aur writer.writerow(['Name', 'Roll', 'Marks']).

## newline='' parameter

open('file.csv', 'w', newline='') lagana zaroori hai taake Windows par faaltu khaali rows na banein.

> Data Science Link: Pandas ka pd.read_csv() bhi isi bunyad par bana hai!

### Example: CSV Write & Read

```python
import csv
with open("test.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["Name", "Score"])
    w.writerow(["Abrar", 95])
with open("test.csv", "r") as f:
    for row in csv.reader(f):
        print(row)
```

## Practice

1. 

## Quiz

**Q1. **

- Comma-Separated Values
- Computer System Variables
- Code Syntax Verification
- Central Sheet View

**Q2. **

- Khaali blank lines na aane ke liye
- File lock karne ke liye
- Error hatane ke liye
- Text color ke liye

**Q3. **

- Single String
- List of strings
- Dictionary
- Tuple
