// Global State
let activeTab = 'curl';
let activeFilter = 'all';

// DOM Elements
const reqMethodSelect = document.getElementById('req-method');
const reqUrlInput = document.getElementById('req-url');
const headersList = document.getElementById('headers-list');
const btnAddHeader = document.getElementById('btn-add-header');
const bodyGroup = document.getElementById('body-group');
const reqBodyTextarea = document.getElementById('req-body');
const codeOutput = document.getElementById('code-output');
const tabButtons = document.querySelectorAll('.tab-btn');
const filterButtons = document.querySelectorAll('.tool-nav-btn');
const searchBar = document.getElementById('search-bar');
const btnCopyCode = document.getElementById('btn-copy-code');
const toastContainer = document.getElementById('toast-container');

// Initial Setup
document.addEventListener('DOMContentLoaded', () => {
  // Set default URL
  reqUrlInput.value = 'https://api.example.com/v1/users';
  
  // Attach event listeners to forms
  reqMethodSelect.addEventListener('change', handleMethodChange);
  reqUrlInput.addEventListener('input', updateGeneratedCode);
  reqBodyTextarea.addEventListener('input', updateGeneratedCode);
  btnAddHeader.addEventListener('click', addNewHeaderRow);
  
  // Add listeners to default header row inputs
  attachHeaderRowListeners(headersList.querySelector('.header-row'));
  
  // Attach event listeners to tabs
  tabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      tabButtons.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      activeTab = e.target.getAttribute('data-tab');
      updateGeneratedCode();
    });
  });

  // Attach event listeners to filter buttons
  filterButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterButtons.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      activeFilter = e.target.getAttribute('data-filter');
      filterToolCards();
    });
  });

  // Attach event listener to search bar
  searchBar.addEventListener('input', filterContent);

  // Copy code button
  btnCopyCode.addEventListener('click', copyCodeToClipboard);

  // Initial update
  updateGeneratedCode();

  // Initialize interactive card tab selectors
  initCardTabs();
});

// Manage Request Method Change (Show/Hide Request Body)
function handleMethodChange() {
  const method = reqMethodSelect.value;
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
    bodyGroup.style.display = 'block';
  } else {
    bodyGroup.style.display = 'none';
  }
  updateGeneratedCode();
}

// Add New Header Row
function addNewHeaderRow() {
  const newRow = document.createElement('div');
  newRow.className = 'header-row';
  newRow.innerHTML = `
    <input type="text" placeholder="Header key" class="header-key">
    <input type="text" placeholder="Value" class="header-val">
    <button class="btn-remove" onclick="removeHeaderRow(this)" type="button">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
    </button>
  `;
  headersList.appendChild(newRow);
  attachHeaderRowListeners(newRow);
  updateGeneratedCode();
}

// Remove Header Row
function removeHeaderRow(btn) {
  const row = btn.closest('.header-row');
  row.remove();
  updateGeneratedCode();
}

// Attach listeners for dynamic generation
function attachHeaderRowListeners(row) {
  const inputs = row.querySelectorAll('input');
  inputs.forEach(input => {
    input.addEventListener('input', updateGeneratedCode);
  });
}

// Parse Header Inputs
function getHeaders() {
  const headerRows = headersList.querySelectorAll('.header-row');
  const headers = {};
  headerRows.forEach(row => {
    const key = row.querySelector('.header-key').value.trim();
    const val = row.querySelector('.header-val').value.trim();
    if (key) {
      headers[key] = val;
    }
  });
  return headers;
}

// Main Dynamic Snippet Generator
function updateGeneratedCode() {
  const method = reqMethodSelect.value;
  const url = reqUrlInput.value.trim() || 'https://api.example.com';
  const headers = getHeaders();
  const body = reqBodyTextarea.value.trim();
  const includeBody = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method) && body;

  let generatedText = '';
  
  // Clear languages classes
  codeOutput.className = 'code-block';

  switch (activeTab) {
    case 'curl':
      generatedText = generateCurlCommand(method, url, headers, body, includeBody);
      break;
    case 'postman':
      codeOutput.classList.add('language-json');
      generatedText = generatePostmanCollection(method, url, headers, body, includeBody);
      break;
    case 'jmeter':
      codeOutput.classList.add('language-xml');
      generatedText = generateJMeterXML(method, url, headers, body, includeBody);
      break;
    case 'readyapi':
      generatedText = generateReadyAPIGroovy(method, url, headers, body, includeBody);
      break;
    case 'bruno':
      generatedText = generateBrunoFile(method, url, headers, body, includeBody);
      break;
    case 'python':
      generatedText = generatePythonCode(method, url, headers, body, includeBody);
      break;
    case 'perl':
      generatedText = generatePerlCode(method, url, headers, body, includeBody);
      break;
  }

  codeOutput.textContent = generatedText;
}

// cURL Generator
function generateCurlCommand(method, url, headers, body, includeBody) {
  let command = `curl -i -X ${method} \\\n  "${url}"`;
  
  // Headers
  for (const [key, val] of Object.entries(headers)) {
    command += ` \\\n  -H "${key}: ${val}"`;
  }
  
  // Body
  if (includeBody) {
    // Escape single quotes for shell safety
    const escapedBody = body.replace(/'/g, "'\\''");
    command += ` \\\n  -d '${escapedBody}'`;
  }
  
  return command;
}

// Postman JSON Collection Generator
function generatePostmanCollection(method, url, headers, body, includeBody) {
  let parsedUrl = { host: ['api', 'example', 'com'], path: ['v1', 'users'], protocol: 'https' };
  try {
    const u = new URL(url);
    parsedUrl.protocol = u.protocol.replace(':', '');
    parsedUrl.host = u.hostname.split('.');
    parsedUrl.path = u.pathname.split('/').filter(p => p);
    if (u.search) {
      parsedUrl.query = [];
      u.searchParams.forEach((v, k) => {
        parsedUrl.query.push({ key: k, value: v });
      });
    }
  } catch (e) {}

  const postmanHeaders = Object.entries(headers).map(([k, v]) => ({
    key: k,
    value: v,
    type: 'text'
  }));

  const requestObj = {
    method: method,
    header: postmanHeaders,
    url: {
      raw: url,
      protocol: parsedUrl.protocol,
      host: parsedUrl.host,
      path: parsedUrl.path
    }
  };

  if (parsedUrl.query) {
    requestObj.url.query = parsedUrl.query;
  }

  if (includeBody) {
    requestObj.body = {
      mode: 'raw',
      raw: body,
      options: {
        raw: {
          language: headers['Content-Type']?.includes('json') ? 'json' : 'text'
        }
      }
    };
  }

  const collection = {
    info: {
      _postman_id: Math.random().toString(36).substring(2, 15),
      name: "Generated Resources Collection",
      schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    item: [
      {
        name: `${method} Request`,
        event: [
          {
            listen: "test",
            script: {
              exec: [
                "pm.test('Status code is 200', function () {",
                "    pm.response.to.have.status(200);",
                "});",
                "pm.test('Response is valid JSON', function () {",
                "    pm.response.to.be.json;",
                "});"
              ],
              type: "text/javascript"
            }
          }
        ],
        request: requestObj
      }
    ]
  };

  return JSON.stringify(collection, null, 2);
}

// JMeter JMX Sampler Generator
function generateJMeterXML(method, url, headers, body, includeBody) {
  let protocol = 'https';
  let host = 'api.example.com';
  let port = '';
  let path = '/v1/users';
  try {
    const u = new URL(url);
    protocol = u.protocol.replace(':', '');
    host = u.hostname;
    port = u.port || '';
    path = u.pathname + u.search;
  } catch(e) {}

  let headersXML = '';
  if (Object.keys(headers).length > 0) {
    headersXML = `\n  <!-- Add HeaderManager as a child node in your JMX plan -->
  <HeaderManager guiclass="HeaderPanel" testclass="HeaderManager" testname="HTTP Header Manager">
    <collectionProp name="HeaderManager.headers">`;
    for (const [k, v] of Object.entries(headers)) {
      headersXML += `
      <elementProp name="" elementType="Header">
        <stringProp name="Header.name">${escapeXml(k)}</stringProp>
        <stringProp name="Header.value">${escapeXml(v)}</stringProp>
      </elementProp>`;
    }
    headersXML += `\n    </collectionProp>
  </HeaderManager>`;
  }

  let bodyXML = '';
  if (includeBody) {
    bodyXML = `
      <boolProp name="HTTPSampler.postBodyRaw">true</boolProp>
      <elementProp name="HTTPsampler.Arguments" elementType="Arguments">
        <collectionProp name="Arguments.arguments">
          <elementProp name="" elementType="HTTPArgument">
            <boolProp name="HTTPArgument.always_encode">false</boolProp>
            <stringProp name="Argument.value">${escapeXml(body)}</stringProp>
            <stringProp name="Argument.metadata">=</stringProp>
          </elementProp>
        </collectionProp>
      </elementProp>`;
  } else {
    bodyXML = `
      <boolProp name="HTTPSampler.postBodyRaw">false</boolProp>
      <elementProp name="HTTPsampler.Arguments" elementType="Arguments" guiclass="HTTPArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true">
        <collectionProp name="Arguments.arguments"/>
      </elementProp>`;
  }

  return `<HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="${method} Request" enabled="true">
      <stringProp name="HTTPSampler.domain">${escapeXml(host)}</stringProp>
      <stringProp name="HTTPSampler.port">${escapeXml(port)}</stringProp>
      <stringProp name="HTTPSampler.protocol">${escapeXml(protocol)}</stringProp>
      <stringProp name="HTTPSampler.contentEncoding">UTF-8</stringProp>
      <stringProp name="HTTPSampler.path">${escapeXml(path)}</stringProp>
      <stringProp name="HTTPSampler.method">${method}</stringProp>
      <boolProp name="HTTPSampler.follow_redirects">true</boolProp>
      <boolProp name="HTTPSampler.auto_redirects">false</boolProp>
      <boolProp name="HTTPSampler.use_keepalive">true</boolProp>
      <boolProp name="HTTPSampler.DO_MULTIPART_POST">false</boolProp>
      <stringProp name="HTTPSampler.embedded_url_re"></stringProp>
      <stringProp name="HTTPSampler.connect_timeout"></stringProp>
      <stringProp name="HTTPSampler.response_timeout"></stringProp>${bodyXML}
  </HTTPSamplerProxy>${headersXML}

<!-- CLI headless run execution command: -->
# jmeter -n -t testplan.jmx -l results.jtl -e -o dashboard_report/`;
}

// ReadyAPI Groovy Assertions & TestRunner
function generateReadyAPIGroovy(method, url, headers, body, includeBody) {
  let groovyAssert = `// ReadyAPI Script Assertions (Groovy)
import groovy.json.JsonSlurper

// 1. Validate response status code
def responseHeaders = messageExchange.responseHeaders
def statusHeader = responseHeaders["#status#"]
assert statusHeader != null : "No status header found"
assert statusHeader.any { it.contains("200") || it.contains("201") } : "Invalid status code: " + statusHeader

log.info "Status Check Passed: " + statusHeader

// 2. Validate content type header matches target
def contentType = responseHeaders["Content-Type"]?.toString()
log.info "Received content type: " + contentType
`;

  if (headers['Content-Type']?.includes('json')) {
    groovyAssert += `
// 3. JSON Structure & Value Assertion
def responseContent = messageExchange.responseContent
assert responseContent != null && responseContent.trim() != "" : "Response body is empty"
def json = new JsonSlurper().parseText(responseContent)

// Edit the line below to check keys specific to your API response
// assert json.id != null : "Response missing dynamic 'id' field"
log.info "Response payload parse completed successfully"
`;
  }

  groovyAssert += `
// CLI Execution Command:
# ./testrunner.sh -s"TestSuite 1" -c"TestCase 1" -r -a -f"reports" "/path/to/project-xml-file.xml"`;

  return groovyAssert;
}

// Bruno .bru format generator
function generateBrunoFile(method, url, headers, body, includeBody) {
  let cleanUrl = url;
  let headersSection = '';
  let bodySection = '';

  if (Object.keys(headers).length > 0) {
    headersSection = '\nheaders {\n';
    for (const [k, v] of Object.entries(headers)) {
      headersSection += `  ${k}: ${v}\n`;
    }
    headersSection += '}';
  }

  if (includeBody) {
    bodySection = `\n\nbody:json {\n${body.split('\n').map(line => '  ' + line).join('\n')}\n}`;
  }

  const lowercaseMethod = method.toLowerCase();

  return `meta {
  name: Generated Request
  type: http
  seq: 1
}

${lowercaseMethod} {
  url: ${cleanUrl}
  body: ${includeBody ? 'json' : 'none'}
  auth: none
}${headersSection}${bodySection}

tests {
  test("status is 200", function() {
    expect(res.getStatus()).to.equal(200);
  });
}`;
}

// Helper to escape XML characters
function escapeXml(unsafe) {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
    }
  });
}

// Filter Tool Cards by Category Buttons
function filterToolCards() {
  const cards = document.querySelectorAll('.tool-card');
  cards.forEach(card => {
    const category = card.getAttribute('data-category');
    const matchesFilter = activeFilter === 'all' || 
                          (activeFilter === 'cli' && category === 'cli') ||
                          (activeFilter === 'gui' && category === 'gui') ||
                          (activeFilter === 'hybrid' && category === 'hybrid');

    const matchesSearch = cardMatchesSearch(card, searchBar.value.toLowerCase());

    if (matchesFilter && matchesSearch) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });
}

// Filter both cards and comparison matrix rows based on search queries
function filterContent() {
  const query = searchBar.value.toLowerCase();
  
  // 1. Filter Tool Cards
  filterToolCards();

  // 2. Filter Table Rows
  const tableRows = document.querySelectorAll('#comparison-table tbody tr');
  tableRows.forEach(row => {
    const text = row.textContent.toLowerCase();
    if (text.includes(query)) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

// Helper: Check if card content matches search query
function cardMatchesSearch(card, query) {
  if (!query) return true;
  const name = card.querySelector('h3').textContent.toLowerCase();
  const desc = card.querySelector('.tool-desc').textContent.toLowerCase();
  const dev = card.querySelector('.tool-developer').textContent.toLowerCase();
  const caseStudyText = card.querySelector('.case-study-desc')?.textContent.toLowerCase() || '';
  const caseStudyTitle = card.querySelector('.case-study-title')?.textContent.toLowerCase() || '';
  
  return name.includes(query) || 
         desc.includes(query) || 
         dev.includes(query) || 
         caseStudyText.includes(query) || 
         caseStudyTitle.includes(query);
}

// Initialize Interactive Card Tab Event Listeners
function initCardTabs() {
  const cards = document.querySelectorAll('.tool-card');
  cards.forEach(card => {
    const tabs = card.querySelectorAll('.card-tab');
    const panelOverview = card.querySelector('.card-panel-overview');
    const panelResources = card.querySelector('.card-panel-resources');
    
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        const target = tab.getAttribute('data-target');
        if (target === 'overview') {
          panelOverview.style.display = 'flex';
          panelResources.style.display = 'none';
        } else {
          panelOverview.style.display = 'none';
          panelResources.style.display = 'flex';
        }
      });
    });
  });
}

// Copy Code to Clipboard
function copyCodeToClipboard() {
  const code = codeOutput.textContent;
  if (!code) return;

  navigator.clipboard.writeText(code)
    .then(() => {
      showToast(`Copied ${activeTab.toUpperCase()} snippet to clipboard!`);
    })
    .catch(err => {
      console.error('Failed to copy: ', err);
    });
}

// Display Custom Toast
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <span class="toast-success-icon">✓</span>
    <span>${message}</span>
  `;
  
  toastContainer.appendChild(toast);

  // Auto-remove toast after transition completes
  setTimeout(() => {
    toast.remove();
  }, 2800);
}

// Python Requests Code Generator
function generatePythonCode(method, url, headers, body, includeBody) {
  let headerStr = JSON.stringify(headers, null, 4);
  let code = `import requests\nimport json\n\nurl = "${url}"\nheaders = ${headerStr}\n\n`;
  
  if (includeBody) {
    try {
      const parsedBody = JSON.parse(body);
      code += `payload = ${JSON.stringify(parsedBody, null, 4)}\n\n`;
      code += `response = requests.${method.toLowerCase()}(url, headers=headers, json=payload)\n`;
    } catch (e) {
      const escapedBody = body.replace(/"/g, '\\"').replace(/\n/g, '\\n');
      code += `payload = "${escapedBody}"\n\n`;
      code += `response = requests.${method.toLowerCase()}(url, headers=headers, data=payload)\n`;
    }
  } else {
    code += `response = requests.${method.toLowerCase()}(url, headers=headers)\n`;
  }

  code += `
print(f"Status Code: {response.status_code}")
try:
    print(json.dumps(response.json(), indent=4))
except json.JSONDecodeError:
    print(response.text)
`;
  return code;
}

// Perl HTTP::Tiny Code Generator
function generatePerlCode(method, url, headers, body, includeBody) {
  let headersPerl = '';
  for (const [k, v] of Object.entries(headers)) {
    headersPerl += `        '${k.replace(/'/g, "\\'")}' => '${v.replace(/'/g, "\\'")}',\n`;
  }

  let code = `use strict;
use warnings;
use HTTP::Tiny;
use JSON::PP;

my $url = '${url.replace(/'/g, "\\'")}';
my $http = HTTP::Tiny->new;

my $headers = {
${headersPerl}    'Accept' => 'application/json'
};

my $response;
`;

  if (includeBody) {
    try {
      const parsedBody = JSON.parse(body);
      code += `my $payload = encode_json(${formatJsonToPerlHash(parsedBody)});\n\n`;
    } catch(e) {
      const escapedBody = body.replace(/'/g, "\\'").replace(/\n/g, "\\n");
      code += `my $payload = '${escapedBody}';\n\n`;
    }
    
    code += `$response = $http->request('${method}', $url, {
    headers => $headers,
    content => $payload
});`;
  } else {
    code += `$response = $http->request('${method}', $url, {
    headers => $headers
});`;
  }

  code += `

if ($response->{success}) {
    print "Status Code: $response->{status}\\n";
    if ($response->{content}) {
        eval {
            my $json = decode_json($response->{content});
            print "Response:\\n" . JSON::PP->new->utf8->pretty->encode($json) . "\\n";
        } or do {
            print "Response:\\n$response->{content}\\n";
        };
    }
} else {
    print "Error: $response->{status} - $response->{reason}\\n";
}
`;
  return code;
}

// Helper: Convert JS object/array to Perl hash/array reference literal
function formatJsonToPerlHash(obj) {
  if (obj === null) return 'undef';
  if (typeof obj === 'string') return `'${obj.replace(/'/g, "\\'")}'`;
  if (typeof obj === 'number' || typeof obj === 'boolean') return obj.toString();
  if (Array.isArray(obj)) {
    return '[' + obj.map(formatJsonToPerlHash).join(', ') + ']';
  }
  if (typeof obj === 'object') {
    let pairs = [];
    for (const [k, v] of Object.entries(obj)) {
      pairs.push(`'${k.replace(/'/g, "\\'")}' => ${formatJsonToPerlHash(v)}`);
    }
    return '{ ' + pairs.join(', ') + ' }';
  }
  return 'undef';
}
