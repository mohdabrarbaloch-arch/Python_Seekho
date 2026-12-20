# 8. Concatenating Strings & f-Strings

*Text ko aapas mein jorna aur modern f-strings*

**Tier:** Tier 1:  Bunyadi Foundations

Alag alag text aur variables ko milana concatenation kehlata hai. Modern Python mein iske liye + operator aur f-strings use hote hain.

## + se Jorna

"Hello " + "World" = "Hello World". Lekin string ke sath number direct + nahi ho sakta — pehle str(number) karna parta hai.

> Rule: 'Umar: ' + 25  ERROR dega! Sahi: 'Umar: ' + str(25)

## Modern f-Strings (Python 3.6+)

f"Mera naam {name} hai aur umar {age} hai" — sabse aasan, tez aur clean tareeqa!

> Pro Tip: Curly braces { } ke andar aap direct variables aur math likh sakte hain: f"2+2={2+2}".

### Example: f-String Example

```python
name = "Abrar"
age = 22
msg = f"Salam, mera naam {name} hai aur umar {age} saal hai."
print(msg)
```

## Practice

1. 

## Quiz

**Q1. **

- + galat hai
- String aur Integer direct concatenate nahi ho sakte
- Hi capital hai
- Python 3 mein + nahi chalta

**Q2. **

- s
- f
- format
- $

**Q3. **

- 5 * 5
- 25
- {25}
- Error
