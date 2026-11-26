const apiProtocol = window.location.protocol === "https:" ? "https:" : "http:";
const apiHost = window.location.hostname || "127.0.0.1";
const API_GET_ONE = `${apiProtocol}//${apiHost}:5001`;
const API_GET = `${apiProtocol}//${apiHost}:5002`;
const API_CREATE = `${apiProtocol}//${apiHost}:5003`;
const API_DELETE = `${apiProtocol}//${apiHost}:5004`;

const methodSelect = document.querySelector("#method");
const studentIdInput = document.querySelector("#studentId");
const bodySection = document.querySelector("#bodySection");
const requestBody = document.querySelector("#requestBody");
const idHint = document.querySelector("#idHint");
const methodChip = document.querySelector("#methodChip");
const executeButton = document.querySelector("#executeButton");
const sampleButton = document.querySelector("#sampleButton");
const result = document.querySelector("#result code");
const responseCode = document.querySelector("#responseCode");
const responseRoute = document.querySelector("#responseRoute");
const responseTime = document.querySelector("#responseTime");
const statusText = document.querySelector("#statusText");
const statusDot = document.querySelector(".status-dot");


const operationDetails = {
  GET_ALL: { method: "GET", needsId: false, needsBody: false, label: "GET /students" },
  GET_ONE: { method: "GET", needsId: true, needsBody: false, label: "GET /students/:id" },
  POST: { method: "POST", needsId: false, needsBody: true, label: "POST /students" },
  DELETE: { method: "DELETE", needsId: true, needsBody: false, label: "DELETE /students/:id" },
};

function selectedOperation() {
  switch (methodSelect.value) {
    case "POST":
      API_BASE = API_CREATE;
      break;
    case "GET_ALL":
      API_BASE = API_GET;
      break;
    case "GET_ONE":
      API_BASE = API_GET_ONE;
      break;
    case "DELETE":
      API_BASE = API_DELETE;
      break;
  }
  document.querySelector("#apiBaseLabel").textContent = API_BASE;
  document.querySelector("#healthLink").href = `${API_BASE}/health`;
  return operationDetails[methodSelect.value];
}

function updateForm() {
  const operation = selectedOperation();
  methodChip.textContent = operation.method;
  bodySection.classList.toggle("is-hidden", !operation.needsBody);
  studentIdInput.required = operation.needsId;
  studentIdInput.disabled = !operation.needsId;
  idHint.textContent = operation.needsId
    ? "Enter the student ID this request should target."
    : "No ID needed for the student list or create request.";

  if (!operation.needsId) studentIdInput.value = "";
  if (operation.needsBody && !requestBody.value.trim()) useSample();
}

function useSample() {
  requestBody.value =
    methodSelect.value === "POST"
      ? JSON.stringify({ name: "Amina Yusuf", email: "amina@example.com", grade: 8 }, null, 2)
      : JSON.stringify({ grade: 9 }, null, 2);
}

function showResponse(status, payload, route, elapsed) {
  responseCode.textContent = status
    ? `${status} ${status === 200 || status === 201 || status === 204 ? "Success" : "Error"}`
    : "Network error";
  responseCode.classList.toggle("error", !status || status >= 400);
  responseRoute.textContent = route;
  responseTime.textContent = `${elapsed} ms`;
  result.textContent = payload === "" ? "No content returned." : JSON.stringify(payload, null, 2);
}

async function executeRequest() {
  const operation = selectedOperation();
  const id = studentIdInput.value.trim();
  const route = operation.needsId ? `/students/${encodeURIComponent(id)}` : "/students";

  if (operation.needsId && !id) {
    showResponse(null, { error: "A student ID is required for this operation." }, route, 0);
    studentIdInput.focus();
    return;
  }

  let body;
  if (operation.needsBody) {
    try {
      body = JSON.parse(requestBody.value);
    } catch {
      showResponse(null, { error: "The request body is not valid JSON." }, route, 0);
      requestBody.focus();
      return;
    }
  }

  const startedAt = performance.now();
  executeButton.disabled = true;
  executeButton.querySelector("span:first-child").textContent = "Executing...";
  statusText.textContent = "Request in progress";
  statusDot.classList.remove("connected");

  try {
    const response = await fetch(`${API_BASE}${route}`, {
      method: operation.method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();
    let payload = text;
    try {
      payload = text ? JSON.parse(text) : "";
    } catch { }
    showResponse(
      response.status,
      payload,
      `${operation.method} ${route}`,
      Math.round(performance.now() - startedAt),
    );
    statusText.textContent = response.ok ? "API connected" : "API returned an error";
    statusDot.classList.toggle("connected", response.ok);
  } catch (error) {
    showResponse(
      null,
      {
        error: `Could not reach ${API_BASE}. Check that the Flask API is running and that this page is served over HTTP (not opened as a file).`,
      },
      `${operation.method} ${route}`,
      Math.round(performance.now() - startedAt),
    );
    statusText.textContent = "Connection failed";
  } finally {
    executeButton.disabled = false;
    executeButton.querySelector("span:first-child").textContent = "Execute request";
  }
}

methodSelect.addEventListener("change", updateForm);
sampleButton.addEventListener("click", useSample);
executeButton.addEventListener("click", executeRequest);

requestBody.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") executeRequest();
});

updateForm();
