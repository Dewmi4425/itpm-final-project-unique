import React, { useState } from 'react';
import { Chatbot as ReactChatbot } from 'react-chatbot-kit';
import 'react-chatbot-kit/build/main.css';
import './Chatbot.css'; // Import our custom styles

import config from './config';
import MessageParser from './MessageParser';
import ActionProvider from './ActionProvider';

const Chatbot = () => {
  const [showBot, setShowBot] = useState(false);

  const toggleBot = () => {
    setShowBot(!showBot);
  };

  return (
    <div className="chatbot-container">
      {showBot && (
        <div className="fixed bottom-20 right-4 z-50 shadow-xl rounded-lg overflow-hidden">
          <div className="w-96 h-[600px] md:w-[450px] md:h-[700px]">
            <ReactChatbot
              config={config}
              messageParser={MessageParser}
              actionProvider={ActionProvider}
              headerText="Event Scheduling Assistant"
              placeholderText="Type your message here..."
            />
          </div>
        </div>
      )}

      <button
        className="fixed bottom-4 right-4 z-50 bg-primary-600 hover:bg-primary-700 text-white rounded-full p-3 shadow-lg transition-all duration-300 flex items-center justify-center"
        onClick={toggleBot}
      >
        {showBot ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <div className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <span className="hidden md:inline">Schedule Event</span>
          </div>
        )}
      </button>
    </div>
  );
};

export default Chatbot;
