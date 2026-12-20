# 30. Complex Data: List of Dictionaries

*Real-world records — Jaise Database tables*

**Tier:** Tier 5:  Dictionaries & Data

Asal dunya mein data simple nahi hota. Ek school ya company mein hazaron students hote hain. Iske liye hum List of Dictionaries banate hain.

## Database Records Structure

students = [ {"id": 1, "name": "Ali"}, {"id": 2, "name": "Sara"} ]. Har record ek dictionary hai, aur poora table ek list hai.

> Accessing: students[0]["name"] pehle student ka naam dega!

## Naya Record Add Karna

students.append({"id": 3, "name": "Hamza"}) se database mein naya row add ho jata hai.

> Pro Tip: Tamam modern Web APIs (REST APIs / JSON) isi structure mein data bhejti hain!

### Example: List of Dicts

```python
students = [
    {"id": 101, "name": "Jan", "city": "Karachi"},
    {"id": 102, "name": "Sara", "city": "Lahore"}
]
for s in students:
    print(f"{s['id']}: {s['name']} ({s['city']})")
```

## Practice

1. 

## Quiz

**Q1. **

- data[1]['name']
- data['name'][1]
- data[0]['B']
- data.B

**Q2. **

- Single String
- List of Dictionaries (JSON Array)
- Nested Tuples
- Set

**Q3. **

- .insert_row()
- .append()
- .add()
- .push()
