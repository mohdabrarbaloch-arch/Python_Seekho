# 45. JSON Serialization: dump() & load()

*Python Lists aur Dictionaries ko files mein save karna*

**Tier:** Tier 7:  Advanced, OOP & Files

Text files mein lists aur dictionaries direct save nahi ho saktin. Iske liye JSON (JavaScript Object Notation) use hota hai jo worldwide standard format hai.

## json.dump(data, file)

Python dictionary ya list ko seedha JSON file mein likh deta hai.

> json.load(file): JSON file ko read karke wapas asil Python dictionary/list bana deta hai!

## APIs & Web Services

Google, Gemini AI, OpenAI, aur tamam web APIs data JSON format mein hi send aur receive karti hain.

> json.dumps() vs json.dump(): 's' wala string banata hai, bina 's' wala file mein likhta hai.

### Example: JSON Serialization

```python
import json
data = {"user": "Abrar", "level": 1}
with open("user.json", "w") as f:
    json.dump(data, f)
with open("user.json", "r") as f:
    loaded = json.load(f)
print(loaded["user"])
```

## Practice

1. 

## Quiz

**Q1. **

- json.save()
- json.dump()
- json.write()
- json.export()

**Q2. **

- json.load()
- json.read()
- json.parse()
- json.import()

**Q3. **

- JavaScript Object Notation
- Java System Online Network
- Joint Source Object Node
- Just Script Output Network
