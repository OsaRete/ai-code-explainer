import "./style.css";

const textareaEl = document.getElementById("code-input");
const selectEl = document.getElementById("mode-select");
const btnExplain = document.getElementById("explain-button");
const btnStop = document.getElementById("stop-button");
const messageEl = document.getElementById("message");
const resultEl = document.getElementById("result");

const state = {
  input: "",
  mode: "beginner",
  output: "",
  loading: false,
  error: null,
  controller: null,
};

function getHasText() {
  return Boolean(textareaEl.value.trim());
}

function render() {
  const hasText = getHasText();

  textareaEl.disabled = state.loading;
  selectEl.disabled = state.loading;
  btnStop.disabled = !state.loading;
  btnExplain.disabled = state.loading || !hasText;
}

function setMessage(text = "") {
  messageEl.textContent = text;
}

function setLoading(isLoading) {
  if (typeof isLoading !== "boolean") return;

  state.loading = isLoading;

  if (isLoading) {
    setMessage("Thinking...");
  } else if (state.error) {
    setMessage(state.error);
  } else {
    setMessage("");
  }

  render();
}

function handleInputChange() {
  state.input = textareaEl.value;

  if (state.loading) return;

  if (!getHasText()) {
    setMessage("Write some code to explain.");
  } else {
    setMessage("");
  }

  render();
}

function handleModeChange() {
  state.mode = selectEl.value;
}

function handleExplainClick() {
  const input = textareaEl.value.trim();

  if (!input) {
    state.error = "Write some code to explain.";
    setMessage(state.error);
    render();
    return;
  }

  state.input = input;
  state.mode = selectEl.value;
  state.error = null;

  explainCode();
}

function handleStopClick() {
  if (!state.loading || !state.controller) return;

  state.controller.abort();
  state.controller = null;
  state.error = "Request cancelled";
  setLoading(false);
}

async function explainCode() {
  const controller = new AbortController();
  state.controller = controller;
  state.output = "";
  state.error = null;
  resultEl.textContent = "";

  setLoading(true);

  try {
    const response = await fetch("/api/explain", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        code: state.input,
        mode: state.mode,
      }),
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}`;

      try {
        const data = await response.json();
        if (data?.error) {
          errorMessage = data.error;
        }
      } catch {
        // ignore JSON parse errors
      }

      throw new Error(errorMessage);
    }

    if (!response.body) {
      throw new Error("ReadableStream is not supported in this browser.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let finalText = "";

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      finalText += chunk;

      state.output = finalText;
      resultEl.textContent = finalText;
    }

    setMessage("Done");
  } catch (err) {
    if (err.name === "AbortError") {
      state.error = "Request cancelled";
    } else {
      state.error = err.message || "Something went wrong";
    }

    setMessage(state.error);
  } finally {
    state.controller = null;
    setLoading(false);
  }
}

function bindEvents() {
  textareaEl.addEventListener("input", handleInputChange);
  selectEl.addEventListener("change", handleModeChange);
  btnExplain.addEventListener("click", handleExplainClick);
  btnStop.addEventListener("click", handleStopClick);
}

bindEvents();
render();