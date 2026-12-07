export interface ResolvedTemplate {
  code: string;
  cursorOffset: number;
}

export const BUILTIN_DEFAULT_TEMPLATES: Record<string, string> = {
  'C++20': `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    $0
    return 0;
}
`,
  'C++17': `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    $0
    return 0;
}
`,
  'Python3': `import sys
input = sys.stdin.readline

def solve():
    $0

if __name__ == "__main__":
    solve()
`,
  'PyPy3': `import sys
input = sys.stdin.readline

def solve():
    $0

if __name__ == "__main__":
    solve()
`,
  Java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        $0
    }
}
`,
};

/**
 * Strips the first `$0` cursor placeholder from a template and returns the
 * resulting code and 0-based character offset for CodeMirror selection.
 */
export function resolveTemplateCursor(template: string): ResolvedTemplate {
  const idx = template.indexOf('$0');
  if (idx === -1) {
    return { code: template, cursorOffset: template.length };
  }
  const code = template.slice(0, idx) + template.slice(idx + 2);
  return { code, cursorOffset: idx };
}
