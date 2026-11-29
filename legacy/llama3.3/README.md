# Legacy: the llama3.3 answers (Christmas 2024)

The first version of this project asked a language model (llama3.3, run locally with
ollama) to estimate the number of Santa-believing households in each of 720 cells
(40 UTC offsets x 18 ten-degree latitude bands). The prompts were scheduled by a generated
Makefile; `outputs/` holds the 720 answers exactly as the model gave them.

The numbers were not good. The model placed Brisbane in the northern hemisphere twice,
described the cell containing Sydney and Melbourne as "Southern Ocean ... mostly uninhabited",
gave Tokyo, Berlin and Manila zero households, and invented several time zones.

They are kept only so that `compare_with_llm.py` can show how far off they were. Nothing
else in the repository reads this directory. The Makefile, `methodology.sh` and the two
prompt-configuration files are in the git history (last present in commit 89356a7).
