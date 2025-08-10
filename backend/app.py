
from flask import Flask, request, jsonify
from flask_cors import CORS
import logging

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')

@app.route('/api/query', methods=['POST'])
def query():
    try:
        user_query = request.json.get('query')
        logging.info(f"Received query: {user_query}")
        # TODO: Integrate ML model here
        response = {
            'answer': f"AgriSakhi's advice for '{user_query}':\n\nThis is a sample response."
        }
        return jsonify(response)
    except Exception as e:
        logging.error(f"Error processing query: {e}")
        return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(debug=True)
