import re

with open("src/App.tsx", "r", encoding="utf-8") as f:
    code = f.read()

# Let's extract the lines 9035 to 9585
lines = code.splitlines()
sub_code = "\n".join(lines[9034:9585])  # 0-indexed

# Simple regex tag parser for JSX tags
# We want to find opening tags <tag> and closing tags </tag>
# Excluding self-closing tags <tag /> or components or attribute values with < or >
# Let's clean up attribute contents first to avoid confusion with > in arrows
def clean_attributes(text):
    # Replace string literals inside attributes with placeholders
    text = re.sub(r'="[^"]*"', '=""', text)
    text = re.sub(r"='[^']*'", "=''", text)
    # Replace JS object/expression contents to avoid > inside braces
    # We can do this simple brace matching replacement
    result = []
    brace_level = 0
    in_tag = False
    for i, char in enumerate(text):
        if char == '<' and not in_tag:
            in_tag = True
            result.append(char)
        elif char == '>' and in_tag and brace_level == 0:
            in_tag = False
            result.append(char)
        elif in_tag:
            if char == '{':
                brace_level += 1
                result.append('_')
            elif char == '}':
                brace_level -= 1
                result.append('_')
            elif brace_level > 0:
                result.append('_')
            else:
                result.append(char)
        else:
            result.append(char)
    return "".join(result)

cleaned = clean_attributes(sub_code)

# Find tags
tag_pattern = re.compile(r'<(/?[a-zA-Z0-9_\-]+)(?:\s+[^>]*)?>')
tags = []
for match in tag_pattern.finditer(cleaned):
    tag_name = match.group(1)
    # Get approximate line number
    pos = match.start()
    line_no = 9035 + cleaned[:pos].count('\n')
    tags.append((tag_name, line_no))

# Now trace stack of tags
stack = []
for tag, l_no in tags:
    if tag.startswith('/'):
        tag_name = tag[1:]
        if not stack:
            print(f"Unmatched closing tag </{tag_name}> at line {l_no}")
        else:
            top, top_l = stack.pop()
            if top != tag_name:
                print(f"Mismatch: opened <{top}> at line {top_l} but closed with </{tag_name}> at line {l_no}")
    else:
        # Check if it is self-closing (ends with / or standard self-closing like input, img, select, option etc. are not self-closing by default but in JSX they are)
        # Note: in cleaned code, we can see if it ends with />
        # Let's get the exact substring of the tag match
        match_str = tag_pattern.search(cleaned, cleaned.find(f"<{tag}")).group(0)
        if match_str.endswith('/>'):
            continue
        # Also inputs are self-closing in JSX if they have />
        stack.append((tag, l_no))

print("Tags remaining on stack:", stack)
