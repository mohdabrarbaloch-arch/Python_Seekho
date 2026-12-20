# 21. for Loops & range()

*Elements aur ranges par bar bar kaam karna*

**Tier:** Tier 4:  Loops & Interaction

Jab ek hi kaam baar baar dohrana ho, ya list ke har item par koi amal karna ho, to for loop use karte hain.

## for item in collection:

Loop list ke pehle element se aakhri tak khud ba khud chalta hai aur har step par item ko ek temporary variable mein rakhta hai.

> range(start, stop, step): range(5) 0 se 4 tak numbers generate karta hai.

## Indentation

for loop ke andar wali statements 4 spaces indented hoti hain.

> Rule: Loop tab tak chalta hai jab tak sequence ke tamam items khatam na ho jayein.

### Example: for Loop Examples

```python
players = ["Babar", "Rizwan", "Shaheen"]
for player in players:
    print(f"Player: {player}")

for i in range(1, 6):
    print(f"2 x {i} = {2 * i}")
```

## Practice

1. 

## Quiz

**Q1. **

- 4 martaba (1, 2, 3, 4)
- 5 martaba
- 6 martaba
- 0 martaba

**Q2. **

- [0, 1, 2, 3, 4]
- [0, 2, 4, 6, 8]
- [2, 4, 6, 8, 10]
- [0, 10]

**Q3. **

- Global variable mein
- Loop ke target variable mein
- Stack mein
- Constant mein
