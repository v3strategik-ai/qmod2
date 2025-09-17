import React from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Brain, 
  MessageSquare, 
  Users, 
  BarChart3, 
  Globe, 
  Zap, 
  Shield, 
  Cpu,
  ArrowRight,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

const LandingPage = ({ onLogin }) => {
  const features = [
    {
      icon: <Brain className="w-8 h-8" />,
      title: "AI-Powered Copilot",
      description: "Intelligent workflow automation with GPT-4 powered insights and recommendations"
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "CRM & Lead Management",
      description: "Complete customer relationship management with advanced lead scoring and tracking"
    },
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: "Integrated Communication",
      description: "Slack-like messaging, video calls, and screen sharing built right into your workflow"
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: "Advanced Analytics",
      description: "Real-time business intelligence with geospatial demographics and competitor analysis"
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "Geospatial Intelligence",
      description: "Satellite view of customer demographics, competitors, and market opportunities"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Workflow Automation",
      description: "Self-healing agents that automate repetitive tasks and optimize business processes"
    }
  ];

  const benefits = [
    "Modular & Customizable Architecture",
    "Enterprise-Grade Security",
    "3D Visualization & AR Support",
    "Bank-Level Data Protection",
    "Real-time Collaboration Tools",
    "Advanced Quoting Engine",
    "Document Management Center",
    "Third-Party Integrations"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-primary circuit-pattern">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10" />
        
        <div className="relative z-10 max-w-6xl mx-auto text-center">
          {/* Logo Section */}
          <div className="mb-8 animate-fade-in">
            <img 
              src="https://customer-assets.emergentagent.com/job_3e5f9cc3-99b2-461c-a85d-ab0b56a8f8ca/artifacts/9yzpt6u0_m1.PNG" 
              alt="modQ Logo" 
              className="w-32 h-32 mx-auto mb-6 animate-float"
            />
            <h1 className="text-brand text-6xl md:text-8xl mb-4">
              modQ
            </h1>
            <p className="text-2xl md:text-3xl text-text-secondary mb-2 font-light">
              Modular Quantum Business Intelligence
            </p>
          </div>

          {/* Value Proposition */}
          <div className="mb-12 animate-slide-up">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-white via-neon-blue to-primary bg-clip-text text-transparent">
              The CRM That Outperforms Salesforce
            </h2>
            <p className="text-xl md:text-2xl text-text-secondary max-w-4xl mx-auto leading-relaxed">
              Revolutionary AI-powered business intelligence platform that rivals enterprise giants 
              while being incredibly user-friendly and completely modular.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col md:flex-row gap-6 justify-center mb-16 animate-slide-up">
            <Button 
              onClick={onLogin}
              className="btn-primary text-lg px-8 py-4 group"
            >
              Get Started Now
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              variant="outline" 
              className="btn-neon text-lg px-8 py-4 group"
            >
              Try Lightweight Widget
              <Sparkles className="w-5 h-5 ml-2 group-hover:rotate-12 transition-transform" />
            </Button>
          </div>

          {/* Widget Promo Banner */}
          <div className="glass-primary p-6 rounded-2xl max-w-4xl mx-auto mb-16 animate-slide-up">
            <Badge className="mb-4 bg-gradient-to-r from-accent to-primary text-white">
              🚀 NEW: Lightweight Widget Demo Available
            </Badge>
            <h3 className="text-2xl font-bold mb-3">
              Super Agent Widget - Your Pocket CEO
            </h3>
            <p className="text-text-secondary text-lg">
              Integrate our intelligent assistant into your existing CRM/ERP via API. 
              Transform any employee into a rockstar with AI-powered insights, workflow automation, 
              and intelligent conversations that act like a Regional Manager and CEO combined.
            </p>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary opacity-20 animate-float" />
        <div className="absolute bottom-20 right-10 w-16 h-16 rounded-full bg-gradient-to-br from-accent to-neon-blue opacity-20 animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-20 w-12 h-12 rounded-full bg-gradient-to-br from-neon-purple to-circuit-green opacity-20 animate-float" style={{ animationDelay: '4s' }} />
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-brand">
              Next-Level Features
            </h2>
            <p className="text-xl text-text-secondary max-w-3xl mx-auto">
              Everything you need to dominate your market, built with cutting-edge AI/ML and NLP technologies
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className="card-glass p-8 hover:scale-105 transition-all duration-300 group"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                <div className="text-primary mb-4 group-hover:text-neon-blue transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-text-secondary">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-6 bg-gradient-to-r from-bg-secondary/50 to-bg-tertiary/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-brand">
              Why Choose modQ?
            </h2>
            <p className="text-xl text-text-secondary">
              Built for the future, designed for today's challenges
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {benefits.map((benefit, index) => (
              <div 
                key={index} 
                className="flex items-center space-x-4 glass-secondary p-4 rounded-lg hover:bg-primary/10 transition-all"
              >
                <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0" />
                <span className="text-lg">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-brand">
            Powered by Advanced Technology
          </h2>
          <p className="text-xl text-text-secondary mb-12">
            Leveraging the latest in AI, ML, NLP, and cloud technologies
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: <Brain />, label: "AI/ML" },
              { icon: <Cpu />, label: "Quantum Computing" },
              { icon: <Shield />, label: "Bank-Level Security" },
              { icon: <Globe />, label: "Cloud Native" }
            ].map((tech, index) => (
              <div key={index} className="glass-primary p-6 rounded-xl group hover:scale-110 transition-all">
                <div className="text-primary mb-3 group-hover:text-neon-blue transition-colors">
                  {tech.icon}
                </div>
                <p className="font-semibold">{tech.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Transform Your Business?
          </h2>
          <p className="text-xl text-text-secondary mb-8">
            Join the quantum leap in business intelligence. Start your journey with modQ today.
          </p>
          
          <div className="flex flex-col md:flex-row gap-6 justify-center">
            <Button 
              onClick={onLogin}
              className="btn-primary text-lg px-10 py-4 group"
            >
              Start Free Trial
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              variant="outline" 
              className="btn-secondary text-lg px-10 py-4"
            >
              Schedule Demo
            </Button>
          </div>

          <div className="mt-12 glass p-6 rounded-xl">
            <p className="text-text-secondary">
              <strong className="text-primary">White Label Available:</strong> Enterprise solutions 
              tailored to your brand. Ongoing consultant support and remote updates included.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border-subtle">
        <div className="max-w-6xl mx-auto text-center">
          <div className="mb-6">
            <img 
              src="https://customer-assets.emergentagent.com/job_3e5f9cc3-99b2-461c-a85d-ab0b56a8f8ca/artifacts/9yzpt6u0_m1.PNG" 
              alt="modQ Logo" 
              className="w-16 h-16 mx-auto mb-4"
            />
            <h3 className="text-brand text-2xl mb-2">modQ</h3>
            <p className="text-text-secondary">
              Modular Quantum Business Intelligence
            </p>
          </div>
          
          <div className="text-text-muted">
            <p>&copy; 2025 modQ. All rights reserved.</p>
            <p className="mt-2">
              Next-level AI/ML • Intelligent Agents • Quantum Business Intelligence
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;