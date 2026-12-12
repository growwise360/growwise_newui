'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Target, GraduationCap, BookOpen, Calculator, CheckCircle, Clock, Users, Award, TrendingUp, Brain, FileText, PenTool, Sparkles, Eye, ChevronRight, Lightbulb, Trophy, BookMarked, Shield, ArrowRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { getDefaultOpenFaqValues } from "@/lib/faq-accordion";
import ProgramRecommendationModal from './ProgramRecommendationModal';
import { RelatedContent } from './seo/RelatedContent';
import { AcademicSeoParentGuidesBlock } from '@/components/camps/AcademicSeoParentGuidesBlock';
import { getParentGuidesForSatPrepPage } from '@/lib/academic-seo-parent-guides';
import { useLocale } from 'next-intl';
import { publicPath } from '@/lib/publicPath';

// Single SAT & ACT readiness CTA: the assessment intake prefills the SAT/PSAT subject;
// the teacher recommends SAT or ACT after the readiness assessment.
const SAT_READINESS_CTA_LABEL = 'Request a free SAT or ACT readiness assessment';
const SAT_READINESS_ASSESSMENT_PATH = '/book-assessment?subject=SAT%2FPSAT';
const SAT_READINESS_NEXT_STEP =
  "SAT, ACT & PSAT · Grades 9–12 · Dublin, CA and online · 2-hour sessions · We'll contact you to confirm a time";

const SAT_FLOATING_SYMBOLS = [
  { symbol: 'SAT', left: 8, top: 12, duration: 8 },
  { symbol: '1400+', left: 22, top: 30, duration: 10 },
  { symbol: 'Math', left: 38, top: 16, duration: 9 },
  { symbol: 'Reading', left: 54, top: 34, duration: 11 },
  { symbol: 'Score', left: 70, top: 18, duration: 8 },
  { symbol: 'Prep', left: 86, top: 38, duration: 10 },
  { symbol: 'Practice', left: 14, top: 58, duration: 12 },
  { symbol: 'Strategy', left: 30, top: 76, duration: 9 },
  { symbol: 'Timing', left: 46, top: 62, duration: 11 },
  { symbol: 'Focus', left: 62, top: 80, duration: 8 },
  { symbol: 'College', left: 78, top: 64, duration: 10 },
  { symbol: 'Growth', left: 92, top: 82, duration: 12 },
] as const;

const SATPage: React.FC<{ learningGuides?: React.ReactNode }> = ({ learningGuides }) => {
  const locale = useLocale();
  const [isAssessmentModalOpen, setIsAssessmentModalOpen] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [hoveredCourse, setHoveredCourse] = useState<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Detect touch device and disable hover effects on mobile
  useEffect(() => {
    const checkTouchDevice = () => {
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isSmallScreen = window.matchMedia('(max-width: 768px)').matches;
      const hasHover = window.matchMedia('(hover: hover)').matches;
      
      setIsTouchDevice(hasTouch && (isSmallScreen || !hasHover));
    };

    checkTouchDevice();
    window.addEventListener('resize', checkTouchDevice);
    
    return () => {
      window.removeEventListener('resize', checkTouchDevice);
    };
  }, []);

  React.useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const satCourses = [
    {
      id: 'sat-level-1',
      name: 'Level 1 – Fix the Gap',
      description: 'Build strong Math and English foundations before diving into SAT prep. Identify and fill critical gaps in your knowledge.',
      duration: '3 months',
      sessions: '2 hrs/session',
      level: 'Foundation Level',
      icon: Lightbulb,
      gradient: 'from-[#1F396D] to-[#29335C]',
      bgGradient: 'bg-gradient-to-br from-[#1F396D]/5 to-[#29335C]/10',
      iconColor: 'text-[#1F396D]',
      hoverBorder: 'border-[#1F396D]/30',
      hoverContent: [
        '3-month program',
        'Strengthen Math & English foundations',
        'Close learning gaps that impact SAT'
      ]
    },
    {
      id: 'sat-level-2',
      name: 'Level 2 – SAT Preparation',
      description: 'Master SAT-specific strategies and practice with timed sections. Learn test-taking techniques that boost your score.',
      duration: '3 months',
      sessions: '2 hrs/session',
      level: 'SAT Strategy',
      icon: Target,
      gradient: 'from-[#F16112] to-[#F1894F]',
      bgGradient: 'bg-gradient-to-br from-[#F16112]/5 to-[#F1894F]/10',
      iconColor: 'text-[#F16112]',
      hoverBorder: 'border-[#F16112]/30',
      hoverContent: [
        '3-month program',
        'Full SAT content coverage',
        'Timed section practice',
        'Learn proven strategies'
      ]
    },
    {
      id: 'sat-level-3',
      name: 'Level 3 – Timed Practice & Accuracy',
      description: 'Intensive practice with real test conditions. Perfect your timing and accuracy with expert doubt clearing support.',
      duration: '1-3 months',
      sessions: '2 hrs/session',
      level: 'Test Mastery',
      icon: Trophy,
      gradient: 'from-[#1F396D] to-[#29335C]',
      bgGradient: 'bg-gradient-to-br from-[#1F396D]/5 to-[#29335C]/10',
      iconColor: 'text-[#1F396D]',
      hoverBorder: 'border-[#1F396D]/30',
      hoverContent: [
        'Simulate real SAT test conditions',
        'Speed + accuracy drills',
        'Full-length practice exams',
        'Personalized doubt clearing'
      ]
    }
  ];

  // Enhanced Program Features for the Header
  const enhancedProgramFeatures = [
    {
      icon: Lightbulb,
      title: 'SAT Readiness in Dublin, CA',
      description: 'GrowWise offers SAT readiness programs for Grades 9-12. Every student starts with a Readiness Check to identify Math and English gaps before beginning SAT prep.',
      color: 'text-[#F16112]',
      bgColor: 'bg-[#F16112]/10',
      delay: '0ms'
    },
    {
      icon: TrendingUp,
      title: 'Step-by-Step SAT Pathway',
      description: 'Level 1 – Fix the Gap (Math & English foundations) | Level 2 – SAT Prep (strategies + timed practice) | Level 3 – Timed Practice (real test simulation + doubt clearing). Serving students in Dublin, Pleasanton, and San Ramon.',
      color: 'text-[#1F396D]',
      bgColor: 'bg-[#1F396D]/10',
      delay: '100ms'
    },
    {
      icon: Trophy,
      title: 'Beyond Test Scores',
      description: 'Our SAT programs build critical thinking and problem-solving skills that support college admissions success and long-term learning confidence.',
      color: 'text-[#F1894F]',
      bgColor: 'bg-[#F1894F]/10',
      delay: '200ms'
    },
    {
      icon: Users,
      title: 'Expert Instructors',
      description: 'Learn from teachers who scored in the 99th percentile and have years of SAT coaching experience',
      color: 'text-[#29335C]',
      bgColor: 'bg-[#29335C]/10',
      delay: '300ms'
    }
  ];

  // Modified hover handlers to respect touch device detection
  const handleMouseEnter = (courseId: string) => {
    if (!isTouchDevice) {
      setHoveredCourse(courseId);
    }
  };

  const handleMouseLeave = () => {
    if (!isTouchDevice) {
      setHoveredCourse(null);
    }
  };

  // Get course gradients
  const getCourseGradients = (course: any) => {
    return {
      gradient: course.gradient,
      bgGradient: course.bgGradient,
      iconColor: course.iconColor,
      hoverBorder: course.hoverBorder
    };
  };

  return (
    <div className="min-h-screen bg-[#ebebeb]" style={{ fontFamily: '"Nunito", "Inter", system-ui, sans-serif' }}>
      
      {/* Enhanced Creative Header Section - SAT Theme */}
      <section className="relative overflow-hidden">
        {/* Animated Background - SAT-themed gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-100">
          {/* Floating SAT symbols */}
          <div className="absolute inset-0 overflow-hidden">
            {SAT_FLOATING_SYMBOLS.map((item, i) => (
              <div
                key={item.symbol}
                className="absolute text-gray-500/60 animate-float-gentle font-semibold"
                style={{
                  left: `${item.left}%`,
                  top: `${item.top}%`,
                  transform: `translateY(${scrollY * 0.05}px)`,
                  animationDelay: `${i * 1.2}s`,
                  animationDuration: `${item.duration}s`,
                  fontSize: `${18 + (i % 4) * 3}px`
                }}
              >
                {item.symbol}
              </div>
            ))}
          </div>
          
          {/* Gradient overlay circles - SAT theme colors */}
          <div className="absolute top-20 left-10 w-64 h-64 bg-[#1F396D]/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-80 h-80 bg-[#F16112]/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-8 py-16">
          {/* Main Header Content */}
          <div className="text-center mb-16">
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-800 mb-6 leading-tight">
              <span className="text-gray-800">SAT Prep Tutoring </span>
              <span className="bg-gradient-to-r from-[#1F396D] to-[#F16112] bg-clip-text text-transparent">
                in Dublin, CA
              </span>
            </h1>
            <div className="inline-flex items-center gap-3 bg-white/30 backdrop-blur-sm rounded-full px-6 py-3 mb-6 border border-gray-200/50">
              <Target className="w-5 h-5 text-[#F1894F]" />
              <span className="text-gray-700 font-medium">Excel in SAT/PSAT with GrowWise</span>
              <Sparkles className="w-5 h-5 text-[#F1894F]" />
            </div>
            
            <p className="text-xl text-gray-600 mb-4 max-w-3xl mx-auto leading-relaxed">
              GrowWise offers SAT and PSAT preparation for Grades 9–12 students in Dublin, CA and the Tri-Valley. From closing foundational gaps in Math and English to mastering test-day strategy, our structured three-level program gives students the tools to reach their target score — with expert coaching and real practice exams, not guesswork.
            </p>
            <p className="text-base text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Between school years, consider{' '}
              <Link href={publicPath('/camps/summer', locale)} className="text-[#1F396D] font-semibold underline hover:text-[#F16112]">
                summer enrichment programs
              </Link>{' '}
              to keep skills sharp.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href={publicPath(SAT_READINESS_ASSESSMENT_PATH, locale)}
                className="inline-flex items-center bg-gradient-to-r from-[#F16112] to-[#F1894F] hover:from-[#d54f0a] hover:to-[#F16112] text-white rounded-full px-8 py-4 text-lg shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F396D] focus-visible:ring-offset-2"
              >
                <Target className="mr-2 w-5 h-5" aria-hidden />
                {SAT_READINESS_CTA_LABEL}
              </Link>
              <a
                href="#sat-programs"
                className="inline-flex min-h-[44px] items-center border-2 border-gray-400 text-gray-700 bg-white/60 hover:bg-white hover:text-[#1F396D] rounded-full px-8 py-4 text-lg backdrop-blur-sm transition-all duration-300 shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F396D] focus-visible:ring-offset-2"
              >
                <Eye className="mr-2 w-5 h-5" aria-hidden />
                View Programs
              </a>
            </div>
            <p className="mt-4 text-sm text-gray-600">{SAT_READINESS_NEXT_STEP}</p>
          </div>

          {/* Integrated "Why Choose Our SAT Programs" */}
          <div className="bg-gradient-to-br from-blue-100/30 via-indigo-100/20 to-purple-200/30 backdrop-blur-lg rounded-[32px] border border-blue-200/30 p-8 lg:p-12 shadow-2xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
                Why Choose Our <span className="text-[#1F396D]">SAT Programs</span>?
              </h2>
              <p className="text-gray-600 text-lg max-w-3xl mx-auto">
                High School SAT Prep in Dublin, CA designed to meet students exactly where they are and guide them step by step toward their target SAT scores.
              </p>
            </div>

            {/* Enhanced Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {enhancedProgramFeatures.map((feature, index) => {
                const IconComponent = feature.icon;
                return (
                  <div 
                    key={index} 
                    className="text-center group"
                    style={{ animationDelay: feature.delay }}
                  >
                    <div className="relative mb-6">
                      <div className={`${feature.bgColor} w-20 h-20 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-all duration-500 shadow-xl backdrop-blur-sm border border-white/20`}>
                        <IconComponent className={`w-10 h-10 ${feature.color}`} />
                      </div>
                      <div className="absolute -inset-2 bg-blue-100/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    </div>
                    <h3 className="font-bold text-gray-800 text-lg mb-3 group-hover:text-[#1F396D] transition-colors duration-300">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Assessment CTA Banner */}
      <div className="bg-amber-50 border-y border-amber-200 py-4 px-4 lg:px-8">
        <p className="text-center text-sm sm:text-base text-amber-900 max-w-3xl mx-auto">
          Not sure which program fits your child?{' '}
          <Link
            href={publicPath(SAT_READINESS_ASSESSMENT_PATH, locale)}
            className="font-semibold text-[#1F396D] underline hover:text-[#F16112]"
          >
            Get a free academic assessment
          </Link>
          {' '}— we'll identify the right level and track before your first session.
        </p>
      </div>

      {/* SAT Courses Section - Matching English Courses Style */}
      <section id="sat-programs" className="scroll-mt-[180px] py-16 px-4 lg:px-8" style={{
        background: `
          radial-gradient(circle at 20% 25%, rgba(31, 57, 109, 0.08) 0%, transparent 15%),
          radial-gradient(circle at 80% 35%, rgba(241, 137, 79, 0.1) 0%, transparent 20%),
          radial-gradient(circle at 45% 70%, rgba(31, 57, 109, 0.06) 0%, transparent 25%),
          radial-gradient(circle at 70% 15%, rgba(241, 97, 18, 0.09) 0%, transparent 18%),
          radial-gradient(circle at 15% 80%, rgba(241, 137, 79, 0.07) 0%, transparent 22%),
          radial-gradient(circle at 90% 60%, rgba(31, 57, 109, 0.05) 0%, transparent 30%),
          radial-gradient(circle at 35% 10%, rgba(241, 97, 18, 0.08) 0%, transparent 20%),
          radial-gradient(circle at 60% 90%, rgba(241, 137, 79, 0.06) 0%, transparent 25%),
          linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.95) 50%, rgba(255, 255, 255, 0.9) 100%)
        `
      }}>
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Our <span className="text-[#1F396D]">SAT Programs</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-2">
              <span className="font-semibold text-gray-700">(3 Levels of Support – From Gaps to Test Day)</span>
            </p>
            <p className="text-base text-gray-600 max-w-2xl mx-auto">
              Three progressive levels designed to take you from foundation to test mastery
            </p>
          </div>

          {/* Results Summary */}
          <div className="mb-6">
            <p className="text-gray-600 text-center">
              Showing {satCourses.length} SAT preparation levels
            </p>
          </div>

          {/* Course Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {satCourses.map((course) => {
              const isHovered = hoveredCourse === course.id;
              const courseGradients = getCourseGradients(course);
              const IconComponent = course.icon;

              return (
                <div
                  key={course.id}
                  className={`relative h-[420px] cursor-pointer group ${!isTouchDevice ? 'perspective-1000' : ''}`}
                  onMouseEnter={() => handleMouseEnter(course.id)}
                  onMouseLeave={handleMouseLeave}
                >
                  {/* Card Container with Conditional 3D Flip */}
                  <div className={`relative w-full h-full transition-transform duration-700 ${
                    !isTouchDevice ? 'transform-style-preserve-3d' : ''
                  } ${
                    !isTouchDevice && isHovered ? 'rotate-y-180' : ''
                  }`}>
                    
                    {/* Front Side - Clean Layout */}
                    <Card className={`absolute inset-0 w-full h-full ${courseGradients.bgGradient} rounded-[24px] shadow-[0px_8px_24px_0px_rgba(0,0,0,0.1)] border-2 border-white/50 hover:border-gray-200 ${!isTouchDevice ? 'backface-hidden' : ''} group-hover:scale-105 transition-all duration-300`}>
                      <CardContent className="p-5 relative flex flex-col h-full justify-between">
                        {/* Top Section - Course Header */}
                        <div className="flex-shrink-0">
                          <div className="flex items-center gap-3 mb-3">
                            <div className={`p-2.5 rounded-2xl bg-gradient-to-br ${courseGradients.gradient} shadow-lg`}>
                              <IconComponent className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <h3 className={`font-bold text-base ${courseGradients.iconColor} leading-tight`}>{course.name}</h3>
                              <Badge className="bg-white/80 text-gray-700 text-xs mt-1">
                                {course.level}
                              </Badge>
                            </div>
                            {/* Hover Indicator - Only show on non-touch devices */}
                            {!isTouchDevice && (
                              <div className="opacity-60 group-hover:opacity-100 transition-opacity duration-300">
                                <Eye className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Course Description */}
                        <div className="flex-grow">
                          <p className="text-gray-600 text-sm mb-2 leading-relaxed line-clamp-2">{course.description}</p>
                          
                          {/* Course Details */}
                          <div className="mb-4 space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Clock className="w-4 h-4 text-[#F16112]" />
                              <span>{course.duration} • {course.sessions} sessions</span>
                            </div>
                          </div>

                          {/* Program fit & rating */}
                          <div className="mb-3 p-3 bg-white/70 backdrop-blur-sm border border-white/50 rounded-xl">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Target className="h-4 w-4 text-[#F16112]" aria-hidden />
                                <span className="font-bold text-sm text-[#1F396D]">Relevant program details</span>
                              </div>
                            </div>
                            <div className="flex items-center mt-2 text-xs text-gray-600">
                              <span>Current pricing sent with your information</span>
                            </div>
                          </div>

                          {/* Mobile/Desktop Responsive Interaction Hint - Only for non-touch devices */}
                          {!isTouchDevice && (
                            <div className="mb-3 p-2.5 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 group-hover:from-blue-50 group-hover:to-indigo-50 group-hover:border-blue-200 transition-all duration-300">
                              <div className="flex items-center gap-2 text-gray-600 group-hover:text-blue-600">
                                <Eye className="w-3.5 h-3.5" />
                                <span className="text-xs font-medium">Hover to flip card</span>
                                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Bottom Section - CTA */}
                        <div className="flex-shrink-0">
                          <Button 
                            onClick={() => setIsAssessmentModalOpen(true)}
                            className={`w-full bg-gradient-to-r ${courseGradients.gradient} text-white rounded-xl py-2.5 text-sm transition-all duration-300 shadow-md hover:shadow-lg group-hover:scale-105`}
                          >
                            {/* Desktop button text - Only for non-touch devices */}
                            {!isTouchDevice && (
                              <div className="hidden md:flex items-center justify-center">
                                <Eye className="mr-2 w-4 h-4" />
                                Hover to reveal information
                              </div>
                            )}
                            {/* Mobile button text or fallback for touch devices */}
                            <div className={`${!isTouchDevice ? 'flex md:hidden' : 'flex'} items-center justify-center`}>
                              <Target className="mr-2 w-4 h-4" />
                              Get More Information
                            </div>
                          </Button>
                        </div>

                        {/* Decorative background elements */}
                        <div className={`absolute -top-10 -right-10 w-20 h-20 bg-gradient-to-br ${courseGradients.gradient} rounded-full opacity-10 transition-all duration-500 group-hover:scale-150 group-hover:opacity-20`} />
                        <div className={`absolute -bottom-6 -left-6 w-16 h-16 bg-gradient-to-br ${courseGradients.gradient} rounded-full opacity-5 transition-all duration-500 group-hover:scale-125 group-hover:opacity-10`} />
                      </CardContent>
                    </Card>

                    {/* Back Side - Enhanced Hover State - Only for non-touch devices */}
                    {!isTouchDevice && (
                      <Card className={`absolute inset-0 w-full h-full ${courseGradients.bgGradient} rounded-[24px] shadow-[0px_16px_32px_0px_rgba(0,0,0,0.15)] border-2 ${courseGradients.hoverBorder} backface-hidden rotate-y-180 scale-105`}>
                        <CardContent className="p-5 relative flex flex-col h-full justify-between overflow-hidden">
                          {/* Top Section - Course Header */}
                          <div className="flex-shrink-0">
                            <div className="flex items-center gap-2 mb-3">
                              <div className={`p-2 rounded-xl bg-gradient-to-br ${courseGradients.gradient} shadow-lg`}>
                                <IconComponent className="w-4 h-4 text-white" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className={`font-bold text-sm ${courseGradients.iconColor} leading-tight`}>{course.name}</h3>
                                <Badge className="bg-white/80 text-gray-700 text-xs mt-1">{course.level}</Badge>
                              </div>
                            </div>
                          </div>
                          
                          {/* Middle Section - Content */}
                          <div className="flex-grow">
                            {/* Program fit */}
                            <div className="mb-3 p-2.5 bg-white/70 backdrop-blur-sm border border-white/50 rounded-xl">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-bold text-sm text-[#1F396D]">Best-fit SAT plan</span>
                              </div>
                              <p className="text-[10px] text-gray-600">Pricing depends on the recommended level and format.</p>
                            </div>

                            {/* What's Included Section */}
                            <div className="mb-3 p-3 bg-white/60 backdrop-blur-sm border border-white/50 rounded-xl">
                              <h4 className="text-xs font-semibold text-gray-700 mb-2">What's Included:</h4>
                              <ul className="space-y-2">
                                {course.hoverContent.map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0 mt-0.5" />
                                    <span className="text-xs text-gray-600 leading-tight">{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Duration Badge */}
                            <div className="flex items-center gap-2 text-xs text-gray-600 mb-3">
                              <Clock className="w-3.5 h-3.5 text-[#F16112]" />
                              <span>{course.duration} • {course.sessions}</span>
                            </div>
                          </div>

                          {/* Bottom Section - CTA */}
                          <div className="flex-shrink-0">
                            <Button
                              onClick={() => setIsAssessmentModalOpen(true)}
                              className={`w-full bg-gradient-to-r ${courseGradients.gradient} text-white rounded-xl py-2.5 text-sm transition-all duration-300 shadow-md hover:shadow-lg`}
                            >
                              <Target className="mr-2 w-4 h-4" />
                              Get More Information
                            </Button>
                          </div>

                          {/* Decorative corner accent */}
                          <div className={`absolute top-0 right-0 w-16 h-16 bg-gradient-to-br ${courseGradients.gradient} rounded-bl-full opacity-10`}></div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SEO Content Sections */}
      <section className="py-16 px-4 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto space-y-10">
          <p className="text-gray-600 leading-relaxed text-lg">
            GrowWise offers structured SAT prep classes and SAT test prep for high school students in Dublin, CA. Our program covers every section of the SAT — math, reading, and writing — with personalized coaching and full practice tests.
          </p>

          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-3">SAT Math Tutoring</h2>
            <p className="text-gray-600 leading-relaxed">The SAT math section tests algebra, problem-solving, and data analysis under time pressure. Our SAT math tutoring builds both content knowledge and test-taking strategy so students perform consistently on exam day.</p>
          </div>

          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-3">SAT Coaching — Strategy and Practice</h2>
            <p className="text-gray-600 leading-relaxed">Beyond content, our SAT coaching covers pacing, elimination strategies, and section-specific techniques. Students take full timed practice tests with detailed score analysis after every session.</p>
          </div>

          <p className="text-gray-600 leading-relaxed">
            Offering SAT tutoring in Dublin CA and serving students from San Ramon, Pleasanton, and Livermore. Located at 4564 Dublin Blvd, Dublin CA 94568.
          </p>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 px-4 lg:px-8 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">SAT Prep — Frequently Asked Questions</h2>
          <p className="text-gray-600 text-center mb-10">What parents and students ask most about GrowWise SAT prep</p>
          <Accordion
            type="multiple"
            className="space-y-4"
            defaultValue={getDefaultOpenFaqValues(7, (i) => `faq-${i}`)}
          >
            {[
              {
                q: 'What does GrowWise SAT prep include?',
                a: "Our SAT prep program covers both sections of the current SAT: Math (Algebra, Advanced Math, Problem Solving) and Evidence-Based Reading & Writing. Every student receives a personalized study plan based on their diagnostic assessment, so we target your child's specific gaps — not a generic syllabus.",
              },
              {
                q: 'How long does the SAT prep program take?',
                a: 'We offer three levels: Level 1 (3 months, foundation building), Level 2 (3 months, score acceleration), and Level 3 (2 months, elite exam readiness). Most students complete 3–5 months of prep to see a meaningful score increase. We recommend starting at least 4–6 months before your target test date.',
              },
              {
                q: 'What score improvement can my student expect?',
                a: 'Results vary by starting point and effort, but our students typically improve 100–250 points over a full prep cycle. Students who complete our Level 1 + Level 2 combination and practice consistently at home see the strongest gains. We track progress with regular mock tests so you always know where you stand.',
              },
              {
                q: 'Do you cover both SAT Math and Reading/Writing, or just one section?',
                a: 'We cover both. Math instruction focuses on the content most heavily tested on the SAT (linear equations, functions, ratios, geometry) along with time-management strategies. Reading/Writing prep builds vocabulary in context, grammar, and evidence-based analysis skills. You can enroll in focused single-section prep if needed.',
              },
              {
                q: 'How small are the SAT prep classes at GrowWise?',
                a: 'All SAT prep sessions run in small groups of 4–8 students maximum, ensuring every student gets personalized attention and can ask questions freely. This is very different from large test-prep chains where classes can have 20–30 students. Sessions are held at our Dublin, CA center with flexible evening and weekend scheduling.',
              },
              {
                q: 'When should my child start SAT prep?',
                a: 'We recommend starting at least 4–6 months before the target test date — typically early 11th grade for the SAT, or 9th–10th grade for the PSAT. Starting earlier allows time to close foundational gaps in math and reading/writing before drilling test-specific strategy.',
              },
              {
                q: 'Does GrowWise offer ACT prep as well?',
                a: 'Yes. GrowWise offers ACT prep alongside SAT and PSAT prep for Grades 9–12, in person in Dublin, CA and online. After the readiness assessment, a teacher recommends whether the SAT or ACT is the better fit, and our team confirms the schedule and pricing.',
              },
            ].map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="bg-white border border-gray-200 rounded-xl shadow-sm">
                <AccordionTrigger className="px-6 py-4 text-left hover:no-underline font-semibold text-gray-900">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-4 text-gray-600 leading-relaxed">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1F396D] via-[#29335C] to-[#1F396D]"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#F16112]/10 to-transparent"></div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-4xl lg:text-5xl font-bold mb-6 text-white">
            Ready to Boost Your SAT Score?
          </h2>
          <p className="text-xl mb-8 text-white/90 leading-relaxed">
            Start your SAT preparation journey with GrowWise's proven methods
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={publicPath(SAT_READINESS_ASSESSMENT_PATH, locale)} className="inline-flex items-center rounded-full bg-gradient-to-r from-[#F16112] to-[#F1894F] px-10 py-4 text-white shadow-xl transition-all duration-300 hover:scale-105 hover:from-[#F1894F] hover:to-[#F16112] hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1F396D]">
              {SAT_READINESS_CTA_LABEL}
              <ChevronRight className="ml-2 w-5 h-5" aria-hidden />
            </Link>
            <Link
              href={publicPath('/contact', locale)}
              className="inline-flex items-center bg-white/10 backdrop-blur-sm border-2 border-white text-white hover:bg-white hover:text-[#1F396D] px-10 py-4 rounded-full transition-all duration-300 transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1F396D]"
            >
              Contact Us
            </Link>
          </div>
          <p className="mt-6 text-sm text-white/80">{SAT_READINESS_NEXT_STEP}</p>
        </div>
      </section>

      {/* Related Content Section */}
      <section className="bg-slate-50 px-4 py-12 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <AcademicSeoParentGuidesBlock locale={locale} guides={getParentGuidesForSatPrepPage()} />
        </div>
      </section>

      {learningGuides}
      <RelatedContent locale={locale} currentPage="sat-prep" />

      {/* Free Assessment Modal */}
      <ProgramRecommendationModal
        isOpen={isAssessmentModalOpen}
        onClose={() => setIsAssessmentModalOpen(false)}
        sourcePage="courses-sat-prep"
        defaultSubject="SAT Prep"
        defaultGradeBand="9-12"
      />
    </div>
  );
};

export default SATPage;
