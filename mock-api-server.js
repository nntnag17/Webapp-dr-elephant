/**
 * Mock Dr. Elephant REST API Server
 * 
 * Serves realistic mock data for the Dr. Elephant web UI.
 * Provides workflow summaries, job summaries, application summaries,
 * search results, and individual workflow/job/application details.
 * 
 * Run with: node mock-api-server.js
 * Listens on port 8090
 */

var http = require('http');
var url = require('url');

// Helper: generate realistic timestamps
function randomTimestamp(daysAgo) {
  var now = Date.now();
  var offset = Math.floor(Math.random() * daysAgo * 24 * 60 * 60 * 1000);
  return now - offset;
}

function formatDuration(ms) {
  return ms.toString();
}

var severities = ['Critical', 'Severe', 'Moderate', 'Low', 'None'];
var jobTypes = ['Spark', 'MapReduce'];
var queues = ['default', 'production', 'staging', 'analytics', 'etl'];

var usernames = ['jsmith', 'agarcia', 'mwilson', 'kpatel', 'ljohnson'];

// Generate workflow summaries
function generateWorkflowSummaries(username) {
  var workflows = [];
  var count = 8;
  for (var i = 0; i < count; i++) {
    var start = randomTimestamp(7);
    var runtime = Math.floor(Math.random() * 3600000) + 60000;
    var severity = severities[Math.floor(Math.random() * severities.length)];
    var resourceUsed = Math.floor(Math.random() * 500000) + 10000;
    var resourceWasted = Math.floor(resourceUsed * Math.random() * 0.4);
    
    var jobsSeverity = {};
    jobsSeverity[severity] = Math.floor(Math.random() * 5) + 1;
    if (Math.random() > 0.5) {
      var otherSev = severities[Math.floor(Math.random() * severities.length)];
      jobsSeverity[otherSev] = (jobsSeverity[otherSev] || 0) + Math.floor(Math.random() * 3) + 1;
    }
    
    workflows.push({
      id: 'workflow_' + (username || 'all') + '_' + i,
      username: username || usernames[Math.floor(Math.random() * usernames.length)],
      starttime: start,
      finishtime: start + runtime,
      runtime: formatDuration(runtime),
      waittime: formatDuration(Math.floor(Math.random() * 300000)),
      resourceused: resourceUsed.toString(),
      resourcewasted: resourceWasted.toString(),
      severity: severity,
      jobsseverity: jobsSeverity,
      queue: queues[Math.floor(Math.random() * queues.length)]
    });
  }
  return workflows;
}

// Generate job summaries
function generateJobSummaries(username) {
  var jobs = [];
  var count = 10;
  for (var i = 0; i < count; i++) {
    var start = randomTimestamp(5);
    var runtime = Math.floor(Math.random() * 1800000) + 30000;
    var severity = severities[Math.floor(Math.random() * severities.length)];
    var resourceUsed = Math.floor(Math.random() * 200000) + 5000;
    var resourceWasted = Math.floor(resourceUsed * Math.random() * 0.3);
    
    var tasksSeverity = {};
    tasksSeverity[severity] = Math.floor(Math.random() * 20) + 1;
    
    jobs.push({
      id: 'job_' + (username || 'all') + '_' + i,
      jobname: 'ETL_Pipeline_Stage_' + (i + 1),
      username: username || usernames[Math.floor(Math.random() * usernames.length)],
      starttime: start,
      finishtime: start + runtime,
      runtime: formatDuration(runtime),
      waittime: formatDuration(Math.floor(Math.random() * 120000)),
      resourceused: resourceUsed.toString(),
      resourcewasted: resourceWasted.toString(),
      severity: severity,
      tasksseverity: tasksSeverity,
      queue: queues[Math.floor(Math.random() * queues.length)]
    });
  }
  return jobs;
}

// Generate application summaries
function generateApplicationSummaries(username) {
  var apps = [];
  var count = 6;
  for (var i = 0; i < count; i++) {
    var start = randomTimestamp(3);
    var runtime = Math.floor(Math.random() * 7200000) + 60000;
    var severity = severities[Math.floor(Math.random() * severities.length)];
    var resourceUsed = Math.floor(Math.random() * 800000) + 20000;
    var resourceWasted = Math.floor(resourceUsed * Math.random() * 0.35);
    
    var heuristicSummary = [
      { name: 'Mapper Speed', severity: severities[Math.floor(Math.random() * severities.length)] },
      { name: 'Reducer Speed', severity: severities[Math.floor(Math.random() * severities.length)] },
      { name: 'Shuffle & Sort', severity: severities[Math.floor(Math.random() * severities.length)] },
      { name: 'Memory Utilization', severity: severities[Math.floor(Math.random() * severities.length)] }
    ];
    
    apps.push({
      id: 'app_' + (username || 'all') + '_' + i,
      username: username || usernames[Math.floor(Math.random() * usernames.length)],
      starttime: start,
      finishtime: start + runtime,
      runtime: formatDuration(runtime),
      waittime: formatDuration(Math.floor(Math.random() * 200000)),
      resourceused: resourceUsed.toString(),
      resourcewasted: resourceWasted.toString(),
      severity: severity,
      heuristicsummary: heuristicSummary,
      jobname: 'application_' + Math.floor(Math.random() * 1000) + '_' + (i + 1)
    });
  }
  return apps;
}

// Single workflow detail
function generateWorkflowDetail(workflowid) {
  var start = randomTimestamp(3);
  var runtime = Math.floor(Math.random() * 3600000) + 120000;
  var severity = severities[Math.floor(Math.random() * severities.length)];
  var resourceUsed = Math.floor(Math.random() * 600000) + 50000;
  var resourceWasted = Math.floor(resourceUsed * Math.random() * 0.3);
  
  var jobsSummaries = [];
  for (var j = 0; j < 4; j++) {
    var jobStart = start + Math.floor(Math.random() * runtime / 2);
    var jobRuntime = Math.floor(Math.random() * 600000) + 30000;
    jobsSummaries.push({
      id: 'job_detail_' + j,
      jobname: 'stage_' + (j + 1) + '_process',
      jobtype: jobTypes[Math.floor(Math.random() * jobTypes.length)],
      username: 'jsmith',
      starttime: jobStart,
      finishtime: jobStart + jobRuntime,
      runtime: formatDuration(jobRuntime),
      waittime: formatDuration(Math.floor(Math.random() * 60000)),
      resourceused: Math.floor(Math.random() * 100000).toString(),
      resourcewasted: Math.floor(Math.random() * 30000).toString(),
      severity: severities[Math.floor(Math.random() * severities.length)]
    });
  }
  
  var jobsSeverity = { Critical: 1, Severe: 1, Moderate: 1, Low: 1 };
  
  return {
    id: workflowid || 'wf_001',
    username: 'jsmith',
    starttime: start,
    finishtime: start + runtime,
    runtime: formatDuration(runtime),
    waittime: formatDuration(Math.floor(Math.random() * 180000)),
    resourceused: resourceUsed.toString(),
    resourcewasted: resourceWasted.toString(),
    severity: severity,
    flowexecid: 'flow_exec_' + Math.floor(Math.random() * 10000),
    flowdefid: 'flow_def_' + Math.floor(Math.random() * 100),
    jobssummaries: jobsSummaries,
    jobsseverity: jobsSeverity,
    queue: 'production'
  };
}

// Single job detail
function generateJobDetail(jobid) {
  var start = randomTimestamp(2);
  var runtime = Math.floor(Math.random() * 1800000) + 60000;
  var severity = severities[Math.floor(Math.random() * severities.length)];
  var resourceUsed = Math.floor(Math.random() * 300000) + 20000;
  var resourceWasted = Math.floor(resourceUsed * Math.random() * 0.25);
  
  var tasksSummaries = [
    { name: 'Mapper Speed', severity: 'Moderate', score: 2, details: ['Average task speed: 1.2 MB/s', 'Expected: 2.5 MB/s'] },
    { name: 'Reducer Memory', severity: 'Low', score: 1, details: ['Memory usage: 60%', 'Allocation: 2048 MB'] },
    { name: 'Shuffle & Sort', severity: 'None', score: 0, details: ['Shuffle time: 12s', 'Sort time: 3s'] },
    { name: 'Disk Spill', severity: 'Severe', score: 3, details: ['Spilled records: 1.2M', 'Increase mapper memory to avoid spills'] }
  ];
  
  var tasksSeverity = { Critical: 2, Severe: 5, Moderate: 12, Low: 30, None: 51 };
  
  return {
    id: jobid || 'job_001',
    username: 'jsmith',
    jobname: 'ETL_Revenue_Aggregation',
    jobtype: 'Spark',
    starttime: start,
    finishtime: start + runtime,
    runtime: formatDuration(runtime),
    waittime: formatDuration(Math.floor(Math.random() * 90000)),
    resourceused: resourceUsed.toString(),
    resourcewasted: resourceWasted.toString(),
    severity: severity,
    jobexecid: 'job_exec_' + Math.floor(Math.random() * 100000),
    jobdefid: 'job_def_' + Math.floor(Math.random() * 1000),
    flowexecid: 'flow_exec_' + Math.floor(Math.random() * 10000),
    flowdefid: 'flow_def_' + Math.floor(Math.random() * 100),
    taskssummaries: tasksSummaries,
    tasksseverity: tasksSeverity,
    queue: 'analytics'
  };
}

// Single application detail
function generateApplicationDetail(appid) {
  var start = randomTimestamp(2);
  var runtime = Math.floor(Math.random() * 5400000) + 120000;
  var severity = severities[Math.floor(Math.random() * severities.length)];
  var resourceUsed = Math.floor(Math.random() * 500000) + 30000;
  var resourceWasted = Math.floor(resourceUsed * Math.random() * 0.35);
  
  var heuristicResults = [
    { name: 'Mapper Speed', severity: 'Moderate', score: 2, details: [{ name: 'Number of tasks', value: '245' }, { name: 'Average task speed', value: '1.8 MB/s' }] },
    { name: 'Reducer Speed', severity: 'Low', score: 1, details: [{ name: 'Number of tasks', value: '50' }, { name: 'Average task speed', value: '3.2 MB/s' }] },
    { name: 'Shuffle & Sort', severity: 'None', score: 0, details: [{ name: 'Total shuffle bytes', value: '2.4 GB' }] },
    { name: 'Memory Utilization', severity: 'Severe', score: 3, details: [{ name: 'Max memory used', value: '3.8 GB' }, { name: 'Allocated memory', value: '4.0 GB' }] },
    { name: 'GC Overhead', severity: 'Critical', score: 4, details: [{ name: 'GC ratio', value: '15%' }, { name: 'Total GC time', value: '45 min' }] }
  ];
  
  return {
    id: appid || 'application_001',
    username: 'jsmith',
    jobtype: 'Spark',
    mapreducejobname: 'Revenue_Report_Q4_2024',
    starttime: start,
    finishtime: start + runtime,
    runtime: formatDuration(runtime),
    waittime: formatDuration(Math.floor(Math.random() * 150000)),
    resourceused: resourceUsed.toString(),
    resourcewasted: resourceWasted.toString(),
    severity: severity,
    trackingurl: 'http://resource-manager:8088/proxy/application_12345_001',
    jobexecid: 'job_exec_' + Math.floor(Math.random() * 100000),
    jobdefid: 'job_def_' + Math.floor(Math.random() * 1000),
    flowexecid: 'flow_exec_' + Math.floor(Math.random() * 10000),
    flowdefid: 'flow_def_' + Math.floor(Math.random() * 100),
    yarnappheuristicresults: heuristicResults,
    queue: 'production'
  };
}

// Search options
function generateSearchOptions() {
  return {
    id: 'search-options',
    jobcategory: ['Spark', 'MapReduce', 'Pig', 'Hive', 'Tez'],
    severities: ['Critical', 'Severe', 'Moderate', 'Low', 'None']
  };
}

// Search results
function generateSearchResults(params) {
  var total = 47;
  var startIdx = parseInt(params.start) || 0;
  var endIdx = parseInt(params.end) || 20;
  var summaries = [];
  
  for (var i = 0; i < Math.min(endIdx, 20); i++) {
    var start = randomTimestamp(14);
    var runtime = Math.floor(Math.random() * 3600000) + 60000;
    var sev = params.severity || severities[Math.floor(Math.random() * severities.length)];
    var type = params['job-type'] || jobTypes[Math.floor(Math.random() * jobTypes.length)];
    
    summaries.push({
      id: 'search_result_' + (startIdx + i),
      username: params.username || usernames[Math.floor(Math.random() * usernames.length)],
      jobname: 'Pipeline_Job_' + (startIdx + i + 1),
      jobtype: type,
      starttime: start,
      finishtime: start + runtime,
      runtime: formatDuration(runtime),
      waittime: formatDuration(Math.floor(Math.random() * 180000)),
      resourceused: (Math.floor(Math.random() * 400000) + 10000).toString(),
      resourcewasted: (Math.floor(Math.random() * 100000)).toString(),
      severity: sev,
      queue: queues[Math.floor(Math.random() * queues.length)]
    });
  }
  
  return {
    id: 'search-result',
    start: startIdx,
    end: endIdx,
    total: total,
    summaries: summaries
  };
}

// Job graph data
function generateJobGraphData() {
  var data = [];
  for (var i = 30; i >= 0; i--) {
    var flowtime = Date.now() - (i * 24 * 60 * 60 * 1000);
    data.push({
      flowtime: flowtime,
      score: Math.floor(Math.random() * 100) + 10,
      flowexecurl: 'http://resource-manager:8088/flow/' + i
    });
  }
  return data;
}

var server = http.createServer(function (req, res) {
  var parsedUrl = url.parse(req.url, true);
  var pathname = parsedUrl.pathname;
  var query = parsedUrl.query;
  
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }
  
  // Health/readiness check: lightweight endpoint for load balancers and monitors.
  // Uses pathname (consistent with the other route matches) so a trailing query
  // string does not break the match. Placed ahead of the catch-all so it wins.
  if (req.method === 'GET' && pathname === '/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  
  var response;
  
  // Workflow summaries
  if (pathname.match(/\/rest\/workflow-summaries/)) {
    response = { 'workflow-summaries': generateWorkflowSummaries(query.username) };
  }
  // Job summaries  
  else if (pathname.match(/\/rest\/job-summaries/)) {
    response = { 'job-summaries': generateJobSummaries(query.username) };
  }
  // Application summaries
  else if (pathname.match(/\/rest\/application-summaries/)) {
    response = { 'application-summaries': generateApplicationSummaries(query.username) };
  }
  // Single workflow
  else if (pathname.match(/\/rest\/workflows/)) {
    response = { workflows: [generateWorkflowDetail(query.workflowid)] };
  }
  // Single job
  else if (pathname.match(/\/rest\/jobs/)) {
    response = { jobs: [generateJobDetail(query.jobid)] };
  }
  // Single application
  else if (pathname.match(/\/rest\/applications/)) {
    response = { applications: [generateApplicationDetail(query.applicationid)] };
  }
  // Search options
  else if (pathname.match(/\/rest\/search-options/)) {
    response = { 'search-options': [generateSearchOptions()] };
  }
  // Search results
  else if (pathname.match(/\/rest\/search-results/)) {
    response = { 'search-results': [generateSearchResults(query)] };
  }
  // Job graph data
  else if (pathname.match(/\/rest\/jobgraphdata/)) {
    response = generateJobGraphData();
  }
  // Health check
  else if (pathname === '/rest/health' || pathname === '/health') {
    response = { status: 'ok', service: 'dr-elephant-mock-api' };
  }
  else {
    // Default: return empty but valid response
    console.log('Unhandled path: ' + pathname + ' query: ' + JSON.stringify(query));
    response = {};
  }
  
  res.writeHead(200);
  res.end(JSON.stringify(response));
});

server.listen(8090, function () {
  console.log('Mock Dr. Elephant API server running on http://localhost:8090');
  console.log('Endpoints:');
  console.log('  GET /rest/workflow-summaries?username=<user>');
  console.log('  GET /rest/job-summaries?username=<user>');
  console.log('  GET /rest/application-summaries?username=<user>');
  console.log('  GET /rest/workflows?workflowid=<id>');
  console.log('  GET /rest/jobs?jobid=<id>');
  console.log('  GET /rest/applications?applicationid=<id>');
  console.log('  GET /rest/search-options');
  console.log('  GET /rest/search-results?username=<user>&...');
  console.log('  GET /rest/jobgraphdata?id=<id>');
  console.log('  GET /rest/health');
});
