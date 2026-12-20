# 31. Nested Structures: Dicts in Dicts

*Complex JSON-style Hierarchical Data*

**Tier:** Tier 5:  Dictionaries & Data

Jab har entity ki apni sub-properties hon, to dictionary ke andar mazeed dictionaries ya lists rakhi jaati hain (Nested Data).

## Dict containing Dicts

users = { "user1": {"name": "Ali", "role": "Admin"}, "user2": {"name": "Sara", "role": "User"} }.

> Deep Access: users["user1"]["role"] se seedha 'Admin' nikal aata hai.

## Dict containing Lists

course = { "title": "Python AI", "topics": ["Basics", "OOP", "FastAPI"] }.

> Real World: AI model configs, user profiles, aur game settings sab nested dicts mein hoti hain.

### Example: Nested Company Structure

```python
company = {
    "name": "Baloch Tech",
    "location": {"city": "Karachi"},
    "team": ["Abrar", "Usman"]
}
print(company["location"]["city"])
print(company["team"][0])
```

## Practice

1. 

## Quiz

**Q1. **

- d['user']['address']['city']
- d['Lahore']
- d['user']['city']
- d.address.city

**Q2. **

- dict['key'][0]
- dict['key'](0)
- dict[0]['key']
- dict.first()

**Q3. **

- math
- json
- random
- time
