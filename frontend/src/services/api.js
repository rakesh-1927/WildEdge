
const API_BASE_URL = 'http://127.0.0.1:8000';

export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/api/health`);

  if (!response.ok) {
    throw new Error('Backend health check failed');
  }

  return response.json();
}

export async function getDashboardData() {
  const response = await fetch(`${API_BASE_URL}/api/dashboard`);

  if (!response.ok) {
    throw new Error('Unable to load dashboard data');
  }

  return response.json();
}

export async function compareGenomes(file1, file2) {
  const formData = new FormData();

  formData.append('file1', file1);
  formData.append('file2', file2);

  const response = await fetch(
    `${API_BASE_URL}/api/genome/compare`,
    {
      method: 'POST',
      body: formData
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || 'Genome comparison failed');
  }

  return result;
}

export async function analyzePopulation(file) {
  const formData = new FormData();

  formData.append('file', file);

  const response = await fetch(
    `${API_BASE_URL}/api/population/analyze`,
    {
      method: 'POST',
      body: formData
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || 'Population analysis failed');
  }

  return result;
}

// Asian Elephant Random Forest prediction
export async function predictHabitat(environment) {
  const response = await fetch(
    `${API_BASE_URL}/api/habitat/predict`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(environment)
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || 'Habitat prediction failed');
  }

  return result;
}
