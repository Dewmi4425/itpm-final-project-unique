import { useState, useEffect, useContext } from 'react';
import api from '../../utils/api'; // Import the configured API instance
import AuthContext from '../../context/AuthContext';
import { isTokenExpired, refreshToken } from '../../utils/tokenUtils';

const TokenTest = () => {
  const { user } = useContext(AuthContext);
  const [tokenInfo, setTokenInfo] = useState(null);
  const [apiResponse, setApiResponse] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && user.token) {
      // Decode token
      try {
        const parts = user.token.split('.');
        if (parts.length === 3) {
          const header = JSON.parse(atob(parts[0]));
          const payload = JSON.parse(atob(parts[1]));

          setTokenInfo({
            header,
            payload,
            isExpired: isTokenExpired(user.token)
          });
        } else {
          setError('Invalid token format');
        }
      } catch (error) {
        setError(`Error decoding token: ${error.message}`);
      }
    } else {
      setError('No token available');
    }
  }, [user]);

  const testApi = async () => {
    try {
      setError('');
      setApiResponse('Loading...');

      // Check if token is expired and refresh if needed
      let currentUser = user;
      if (isTokenExpired(user.token)) {
        console.log('Token expired, refreshing...');
        currentUser = await refreshToken(user);
      }

      // API instance already has the token in its headers
      const { data } = await api.get('/api/students');
      setApiResponse(data);
    } catch (error) {
      console.error('API call error:', error);

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to call API. Please try again.';

      setError(errorMessage);
      setApiResponse(null);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">Token Test</h2>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {tokenInfo && (
        <div className="mb-4">
          <h3 className="font-semibold mb-2">Token Information:</h3>
          <div className="bg-gray-100 p-4 rounded">
            <p><strong>Header:</strong> {JSON.stringify(tokenInfo.header)}</p>
            <p><strong>Payload:</strong> {JSON.stringify(tokenInfo.payload)}</p>
            <p><strong>Is Expired:</strong> {tokenInfo.isExpired ? 'Yes' : 'No'}</p>
          </div>
        </div>
      )}

      <div className="mb-4">
        <button
          onClick={testApi}
          className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
        >
          Test API Call
        </button>
      </div>

      {apiResponse && (
        <div>
          <h3 className="font-semibold mb-2">API Response:</h3>
          <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-60 text-xs">
            {JSON.stringify(apiResponse, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default TokenTest;
