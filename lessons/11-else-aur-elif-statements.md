# 11. else aur elif Statements

*Multiple branches aur mutabadil faislay*

**Tier:** Tier 2:  Logic & Control Flow

if sirf ek condition check karta hai. Jab mutabadil raste chahiye hon to elif (else if) aur else use karte hain.

## elif aur else ka farq

elif naye tests ke liye hota hai. else aakhir mein catch-all hota hai agar koi bhi condition match na ho.

> Order: if → elif → elif → else (hamesha if pehle aur else aakhir mein).

### Example: Grading System

```python
marks = 82
if marks >= 80:
    grade = "A+"
elif marks >= 70:
    grade = "A"
elif marks >= 60:
    grade = "B"
else:
    grade = "Fail"
print(f"Result: {grade}")
```

## Practice

1. 

## Quiz

**Q1. **

- Hamesha
- Jab if aur tamam elif conditions False ho jayein
- Jab if True ho
- Error aane par

**Q2. **

- else if
- error if
- extra if
- end if

**Q3. **

- Sirf 1
- Sirf 3
- Jitne chahein utne
- Koi nahi
