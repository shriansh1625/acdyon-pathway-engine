'use client';

import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PathwayForm, type PathwayFormHandle } from '@/components/form/PathwayForm';
import { RecommendationCard } from '@/components/result/RecommendationCard';
import { AmbientBackground } from '@/components/shared/AmbientBackground';
import { PageTransition } from '@/components/shared/PageTransition';
import { SectionDivider } from '@/components/shared/SectionDivider';
import {
  scaleIn,
  slideInRight,
  staggerContainer,
  staggerItem,
  viewportOnce,
} from '@/lib/motion-variants';
import { useAppFeatures } from '@/hooks/useAppFeatures';
import type {
  FormData,
  RecommendationResult,
  RecommendationSource,
  SubmissionRecord,
} from '@/types';

const pathways = [
  { label: 'Certification', desc: 'Skill-focused, industry-ready' },
  { label: 'DBA', desc: 'Leadership & strategy' },
  { label: 'PhD', desc: 'Research & academia' },
  { label: 'Honorary', desc: 'Legacy & recognition' },
];

export function HomePage() {
  const [formData, setFormData] = useState<FormData | null>(null);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [source, setSource] = useState<RecommendationSource | undefined>(undefined);
  const [emailSent, setEmailSent] = useState(false);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<PathwayFormHandle>(null);
  const { emailNotifications } = useAppFeatures();

  const scrollToForm = useCallback(() => {
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleSubmitSuccess = useCallback(
    (
      recommendationResult: RecommendationResult,
      record: SubmissionRecord,
      options?: {
        source?: RecommendationSource;
        emailSent?: boolean;
        emailConfigured?: boolean;
        emailError?: string;
      },
    ) => {
      const submittedData: FormData = {
        fullName: record.full_name,
        email: record.email,
        highestQualification: record.highest_qualification,
        yearsOfExperience: record.years_of_experience,
        currentProfession: record.current_profession,
        careerGoal: record.career_goal,
      };

      setFormData(submittedData);
      setResult(recommendationResult);
      setSource(options?.source);
      setEmailSent(options?.emailSent ?? false);
      setEmailConfigured(options?.emailConfigured ?? false);
      setEmailError(options?.emailError);

      requestAnimationFrame(() => {
        document.getElementById('recommendation-result')?.scrollIntoView({ behavior: 'smooth' });
      });
    },
    [],
  );

  const handleReset = useCallback(() => {
    setFormData(null);
    setResult(null);
    setSource(undefined);
    setEmailSent(false);
    setEmailConfigured(false);
    setEmailError(undefined);
    formRef.current?.reset();
    scrollToForm();
    requestAnimationFrame(() => {
      document.getElementById('fullName')?.focus();
    });
  }, [scrollToForm]);

  return (
    <PageTransition>
      <div className="relative mx-auto max-w-page px-4 sm:px-6 md:px-8">
        <AmbientBackground />

        {/* Hero */}
        <section className="relative grid gap-10 pb-14 pt-12 md:grid-cols-[1.1fr_0.9fr] md:gap-16 md:pb-20 md:pt-16">
          <motion.div
            className="flex flex-col justify-center text-left"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div className="mb-4 flex flex-wrap items-center gap-2" variants={staggerItem}>
              <p className="section-label">Academic pathway advisor</p>
              {emailNotifications && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-teal-800">
                  <Mail className="h-3 w-3" />
                  Email results
                </span>
              )}
            </motion.div>
            <motion.h1
              className="display-heading mb-5 text-4xl font-semibold leading-[1.1] md:text-[2.75rem] lg:text-5xl"
              variants={staggerItem}
            >
              Find the degree path that actually fits your career.
            </motion.h1>
            <motion.p
              className="mb-8 max-w-lg text-base leading-relaxed text-ink-muted md:text-[1.05rem]"
              variants={staggerItem}
            >
              Tell us where you are professionally. We&apos;ll suggest whether a certification,
              DBA, PhD, or honorary doctorate makes the most sense — with a clear explanation
              behind it.
            </motion.p>
            <motion.div variants={staggerItem}>
              <motion.div
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="inline-block"
              >
                <Button onClick={scrollToForm} size="lg" className="group gap-2 rounded-full px-7">
                  Start your profile
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div
            className="paper-card-dark grain relative overflow-hidden p-6 md:p-8"
            initial="hidden"
            animate="visible"
            variants={slideInRight}
            whileHover={{ y: -4, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
          >
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-teal-500/10 blur-2xl" />
            <p className="relative mb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-[hsl(var(--text-on-dark-muted))]">
              Four pathways we consider
            </p>
            <motion.ul
              className="relative space-y-1"
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
            >
              {pathways.map((item, index) => (
                <motion.li
                  key={item.label}
                  variants={staggerItem}
                  whileHover={{ x: 4, transition: { duration: 0.2 } }}
                  className="group flex cursor-default items-start gap-4 rounded-lg border-b border-white/10 px-2 py-3 last:border-0"
                >
                  <span className="mt-0.5 font-mono text-xs text-[hsl(var(--accent))] transition-colors duration-300 group-hover:text-amber-300">
                    0{index + 1}
                  </span>
                  <div>
                    <p className="font-medium text-[hsl(var(--text-on-dark))] transition-colors duration-300 group-hover:text-white">
                      {item.label}
                    </p>
                    <p className="text-sm text-[hsl(var(--text-on-dark-muted))]">{item.desc}</p>
                  </div>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        </section>

        {/* Form */}
        <section className="relative pb-10">
          <SectionDivider label="Step 01" />
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            variants={scaleIn}
          >
            <PathwayForm
              ref={formRef}
              onSubmitSuccess={handleSubmitSuccess}
              isSubmitting={isSubmitting}
              setIsSubmitting={setIsSubmitting}
              emailNotificationsEnabled={emailNotifications}
            />
          </motion.div>
        </section>

        {/* Result */}
        <section className="relative pb-16 md:pb-24">
          <AnimatePresence mode="wait">
            {result && formData && (
              <motion.div
                key="result-section"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <SectionDivider label="Your result" />
                <RecommendationCard
                  result={result}
                  formData={formData}
                  onReset={handleReset}
                  source={source}
                  emailSent={emailSent}
                  emailConfigured={emailConfigured}
                  emailError={emailError}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </PageTransition>
  );
}
