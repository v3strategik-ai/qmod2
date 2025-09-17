import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { 
  Brain, 
  Send, 
  User, 
  Bot, 
  MessageSquare, 
  Sparkles,
  TrendingUp,
  Users,
  Target,
  Lightbulb
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AICopilot = ({ user }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const messagesEndRef = useRef(null);

  const suggestedQuestions = [
    "Analyze my lead pipeline and suggest improvements",
    "What are the best strategies for converting qualified leads?",
    "Show me insights about my closed-won deals",
    "How can I improve my sales process?",
    "What trends do you see in my customer data?",
    "Suggest automation workflows for lead nurturing"
  ];

  useEffect(() => {
    // Initialize session ID
    setSessionId(`modq_${user.id}_${Date.now()}`);
    
    // Welcome message
    setMessages([
      {
        type: 'bot',
        content: `Welcome to modQ AI Copilot, ${user.name}! I'm your intelligent business assistant. I can help you analyze leads, optimize workflows, and provide strategic insights. What would you like to know?`,
        timestamp: new Date()
      }
    ]);
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = async (message = inputMessage) => {
    if (!message.trim()) return;

    const userMessage = {
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await axios.post(`${API}/ai/chat`, {
        message: message,
        session_id: sessionId
      }, { withCredentials: true });

      const botMessage = {
        type: 'bot',
        content: response.data.response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
      setSessionId(response.data.session_id);

    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message to AI copilot');
      
      const errorMessage = {
        type: 'bot',
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
        isError: true
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleSuggestedQuestion = (question) => {
    sendMessage(question);
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center animate-pulse-neon">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-brand">AI Copilot</h2>
        </div>
        <p className="text-text-secondary max-w-2xl mx-auto">
          Your intelligent business assistant powered by GPT-4. Get insights, automate workflows, 
          and optimize your CRM operations with AI-driven recommendations.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: <MessageSquare />, label: "Chat Sessions", value: "Active" },
          { icon: <TrendingUp />, label: "AI Insights", value: "Available" },
          { icon: <Users />, label: "Lead Analysis", value: "Ready" },
          { icon: <Target />, label: "Automation", value: "Enabled" }
        ].map((stat, index) => (
          <Card key={index} className="card-glass text-center">
            <CardContent className="py-4">
              <div className="text-primary mb-2 flex justify-center">
                {stat.icon}
              </div>
              <div className="text-sm text-text-secondary">{stat.label}</div>
              <div className="font-medium text-success">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chat Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Messages */}
        <div className="lg:col-span-2">
          <Card className="card-glass h-96">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Brain className="w-5 h-5 text-primary" />
                <span>AI Conversation</span>
                <Badge className="bg-success/20 text-success border-success/30">
                  Live
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col h-full">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex items-start space-x-2 max-w-[80%] ${
                      message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                    }`}>
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        message.type === 'user' 
                          ? 'bg-primary/20' 
                          : message.isError 
                            ? 'bg-error/20' 
                            : 'bg-secondary/20'
                      }`}>
                        {message.type === 'user' ? (
                          <User className="w-4 h-4 text-primary" />
                        ) : (
                          <Bot className={`w-4 h-4 ${message.isError ? 'text-error' : 'text-secondary'}`} />
                        )}
                      </div>
                      
                      {/* Message Bubble */}
                      <div className={`rounded-lg px-4 py-2 ${
                        message.type === 'user'
                          ? 'bg-primary text-white'
                          : message.isError
                            ? 'bg-error/20 text-error'
                            : 'bg-bg-secondary border border-border-subtle text-text-primary'
                      }`}>
                        <div className="text-sm whitespace-pre-wrap">
                          {message.content}
                        </div>
                        <div className={`text-xs mt-1 opacity-70 ${
                          message.type === 'user' ? 'text-white' : 'text-text-muted'
                        }`}>
                          {formatTime(message.timestamp)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {loading && (
                  <div className="flex justify-start">
                    <div className="flex items-start space-x-2">
                      <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-secondary" />
                      </div>
                      <div className="bg-bg-secondary border border-border-subtle rounded-lg px-4 py-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Input Form */}
              <form onSubmit={handleSubmit} className="flex space-x-2">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask me anything about your leads, sales process, or business insights..."
                  disabled={loading}
                  className="flex-1 bg-bg-secondary border-border-subtle"
                />
                <Button 
                  type="submit" 
                  disabled={loading || !inputMessage.trim()}
                  className="btn-primary"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Suggested Questions */}
        <div>
          <Card className="card-glass">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Lightbulb className="w-5 h-5 text-warning" />
                <span>Suggested Questions</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {suggestedQuestions.map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full text-left h-auto p-3 glass-secondary hover:bg-primary/10 transition-all text-sm"
                  onClick={() => handleSuggestedQuestion(question)}
                  disabled={loading}
                >
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-3 h-3 text-primary flex-shrink-0" />
                    <span className="text-left">{question}</span>
                  </div>
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* AI Features */}
          <Card className="card-glass mt-6">
            <CardHeader>
              <CardTitle>AI Capabilities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full" />
                  <span>Lead Analysis & Scoring</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full" />
                  <span>Sales Process Optimization</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full" />
                  <span>Workflow Automation</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full" />
                  <span>Business Intelligence</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full" />
                  <span>Strategic Recommendations</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AICopilot;