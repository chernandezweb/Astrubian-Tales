with open("src/App.tsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

# Let's inspect lines 9030 to 9590
start_line = 9034
end_line = 9585

stack = []
for idx in range(start_line, end_line + 1):
    line = lines[idx]
    for col, char in enumerate(line):
        if char in '{[(':
            stack.append((char, idx + 1, col + 1))
        elif char in '}])':
            if not stack:
                print(f"Unmatched closing char {char} at line {idx+1}, col {col+1}")
            else:
                top, l_num, c_num = stack.pop()
                # Check match
                if (char == '}' and top != '{') or (char == ']' and top != '[') or (char == ')' and top != '('):
                    print(f"Mismatch: opened {top} at line {l_num}, col {c_num} but closed with {char} at line {idx+1}, col {col+1}")

print("Stack size at end:", len(stack))
for item in stack:
    print("Remaining on stack:", item)
