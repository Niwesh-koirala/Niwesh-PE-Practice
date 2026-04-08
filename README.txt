PE CBT CSV + QPics + Explanations + Randomized Sections

New CSV columns supported:
- CorrectAnswer
- Explanation
- Image

Recommended header row:
Question,Section,Subsection,Detail,A.,B.,C.,D.,CorrectAnswer,Explanation,Image

Example row:
Question 1,Program Management,Quantity Survey,"A 227-ft length of canal...",234,280,292,327,D,"Compute the lined perimeter, multiply by thickness and length, then add waste.",Q1.jpg

How it works:
1. The app reads Questions.csv each time you refresh.
2. It builds a section list automatically from the Section column.
3. You choose one or more sections in the setup window.
4. The app shuffles those questions and creates a randomized exam.
5. If CorrectAnswer and Explanation are filled in, the Reveal Answer / Explanation button shows them.

Image behavior:
- If Image has Q1.jpg, the app checks:
  - Q1.jpg
  - QPics/Q1.jpg
- If Image is blank, it also tries names like:
  - QPics/Q1.png
  - QPics/Q1.jpg
  - QPics/Question 1.png

Important:
Run through a local server:
python -m http.server 8000
Then open:
http://localhost:8000
