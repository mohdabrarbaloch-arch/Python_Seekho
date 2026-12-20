# 18. Lists: Deleting & Removing

*del aur remove() se safai karna*

**Tier:** Tier 3:  Sequences & Collections

Jab list se koi cheez nikalni ho, to hum del (index ke zariye) ya remove() (value ke zariye) use karte hain.

## del statement

del tasks[0] index 0 wale element ko khatam kar deta hai aur aage ke elements automatically shift ho jate hain.

> Rule: del index se delete karta hai.

## remove(value) method

tasks.remove("Call Ali") makhsoos value dhoond kar delete karta hai. Agar value mojood na ho to ValueError aata hai.

> Note: Agar list mein aik value do martaba ho, to remove() sirf PEHLI wali delete karta hai.

### Example: del vs remove

```python
tasks = ["Email", "Meeting", "Coding"]
del tasks[1]
tasks.remove("Coding")
print(tasks)
```

## Practice

1. 

## Quiz

**Q1. **

- Number 2 ko delete karta hai
- Index 2 wale element ko delete karta hai
- 2 elements delete karta hai
- Error deta hai

**Q2. **

- Kuch nahi hoga
- ValueError aayega
- None aayega
- False aayega

**Q3. **

- Teeno
- Sirf pehla wala
- Aakhri wala
- Koi nahi
