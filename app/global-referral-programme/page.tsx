'use client'

import './referral-programme.css'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { preconnect, prefetchDNS } from 'react-dom'
import {
  ArrowRight,
  Briefcase,
  Building2,
  ChevronDown,
  Clock,
  Globe,
  Headphones,
  Send,
  Users,
} from 'lucide-react'
import CampaignHeader from '@/components/layout/CampaignHeader'
import CampaignFooter from '@/components/layout/CampaignFooter'
import CandidateCTA from '@/components/sections/CandidateCTA'
import { useBookCall } from '@/components/sections/BookCall/BookCallContext'
import { COMPANY_STATS } from '@/lib/company-stats'
import { CALENDLY_URL } from '@/lib/constants'
import {
  fillHubSpotAttribution,
  fillReadyHubSpotForms,
  getAttribution,
  hubSpotFormEmail,
} from '@/lib/attribution'
import {
  fireContactConversion,
  newLeadEventId,
  pushBookCallClickEvent,
  pushHubSpotSubmitEvent,
  sendServerLead,
  sha256Email,
  withTimeout,
} from '@/utils/conversion'

const HS_EMBED_SRC = 'https://js-eu1.hsforms.net/forms/embed/145156571.js'
const HS_FORM_HTML =
  '<div class="hs-form-frame w-full relative z-10" data-region="eu1" ' +
  'data-form-id="222670cf-e746-486b-bb85-9d62abb4193a" data-portal-id="145156571"></div>' +
  `<script>window.__hsFormsEmbed=true</script><script src="${HS_EMBED_SRC}" async></script>`

const HubSpotFormEmbed = React.memo(function HubSpotFormEmbed() {
  return <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: HS_FORM_HTML }} />
})

const howItWorksSteps = [
  {
    num: '01',
    tag: 'CONNECT',
    title: 'Make an introduction.',
    description:
      'Refer a business that could benefit from our international employment services.',
    badgeClass: 'grp-timeline-badge-1',
  },
  {
    num: '02',
    tag: 'COLLABORATE',
    title: "We'll take it from here.",
    description:
      'Our team explores the opportunity and helps the company find the right solution.',
    badgeClass: 'grp-timeline-badge-2',
  },
  {
    num: '03',
    tag: 'GET REWARDED',
    title: 'Celebrate shared success.',
    description:
      'Receive your reward when your referral meets the programme conditions.',
    badgeClass: 'grp-timeline-badge-3',
  },
]

const referralTargets = [
  {
    label: 'Businesses expanding globally',
    icon: Globe,
  },
  {
    label: 'Companies hiring international talent',
    icon: Users,
  },
  {
    label: 'HR teams seeking EOR or payroll solutions',
    icon: Briefcase,
  },
  {
    label: 'Organisations navigating global mobility',
    icon: Send,
  },
]

const faqItems = [
  {
    question: 'Who can participate?',
    answer:
      'Individuals invited to participate in the programme, subject to the programme terms.',
  },
  {
    question: 'When will I receive my reward?',
    answer:
      '€600 when your referral becomes a qualifying Jackson & Frank client, plus €1,200 after six months of active cooperation, subject to the programme conditions.',
  },
  {
    question: 'Can I refer more than one company?',
    answer: 'You can submit multiple referrals, subject to the programme terms.',
  },
  {
    question: "What if I don't know which services the company needs?",
    answer:
      "That's absolutely fine. Our team will help identify the right solution.",
  },
  {
    question: 'Can I refer a company without accepting a reward?',
    answer:
      'Absolutely. We welcome introductions from people who share our vision of removing barriers to international careers.',
  },
]

export default function GlobalReferralProgrammePage() {
  const { openBookCall } = useBookCall()

  preconnect('https://js-eu1.hsforms.net')
  preconnect('https://forms-eu1.hsforms.com')
  prefetchDNS('https://www.google.com')
  prefetchDNS('https://www.gstatic.com')

  const [isFormLoaded, setIsFormLoaded] = useState(false)
  const [isFormSlow, setIsFormSlow] = useState(false)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  useEffect(() => {
    const showForm = () => setIsFormLoaded(true)

    const w = window as typeof window & { __hsFormsEmbed?: boolean }
    if (!w.__hsFormsEmbed) {
      w.__hsFormsEmbed = true
      const script = document.createElement('script')
      script.src = HS_EMBED_SRC
      script.async = true
      document.body.appendChild(script)
    }

    let converted = false
    const onSubmitted = (event?: Event) => {
      if (converted) return
      converted = true
      fireContactConversion()
      const eventId = newLeadEventId()
      sendServerLead(eventId)
      const formId = (event as CustomEvent<{ formId?: string }> | undefined)?.detail?.formId
      void withTimeout(hubSpotFormEmail(event).then((email) => sha256Email(email)), 600).then(
        (hash) => {
          pushHubSpotSubmitEvent({
            eventId,
            formId,
            campaign: 'global_referral_programme',
            utm: getAttribution().last,
            sha256Email: hash,
          })
        }
      )
    }

    const onReady = (event: Event) => {
      showForm()
      fillHubSpotAttribution(event)
    }

    window.addEventListener('hs-form-event:on-ready', onReady)
    window.addEventListener('hs-form-event:on-submission:success', onSubmitted)
    if (fillReadyHubSpotForms() > 0) showForm()

    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; eventName?: string } | undefined
      if (data?.type === 'hsFormCallback') {
        if (data.eventName === 'onFormReady') showForm()
        if (data.eventName === 'onFormSubmitted') onSubmitted()
      }
    }
    window.addEventListener('message', onMessage)

    const timer = setTimeout(() => setIsFormSlow(true), 8000)

    return () => {
      window.removeEventListener('hs-form-event:on-ready', onReady)
      window.removeEventListener('hs-form-event:on-submission:success', onSubmitted)
      window.removeEventListener('message', onMessage)
      clearTimeout(timer)
    }
  }, [])

  return (
    <div className="grp-page">
      <CampaignHeader />

      <main>
        {/* HERO SECTION */}
        <section id="hero" className="grp-hero">
          <div className="grp-hero-glow-1" aria-hidden="true" />
          <div className="grp-hero-glow-2" aria-hidden="true" />

          <div className="grp-container">
            <div className="grp-hero-grid">
              {/* Left Column */}
              <div className="grp-hero-content">
                <p className="grp-eyebrow">
                  Jackson &amp; Frank Global Referral Programme
                </p>

                <h1 className="grp-hero-title">
                  NO BARRIERS TO INTERNATIONAL CAREERS.
                </h1>

                <h2 className="grp-hero-subheading">
                  Your network. Someone else&apos;s future.
                </h2>

                <p className="grp-hero-intro">
                  One introduction can open a world of opportunities. Connect businesses
                  with Jackson &amp; Frank and help make international careers possible.
                </p>

                {/* Reward Card */}
                <div className="grp-reward-card">
                  <div className="grp-reward-header">
                    <div>
                      <p className="grp-reward-eyebrow">Your network. Your reward.</p>
                      <p className="grp-reward-label">Earn up to</p>
                    </div>
                    <div className="grp-reward-total-wrap">
                      <div className="grp-reward-total">€1,800</div>
                      <p className="grp-reward-per">For every qualifying referral</p>
                    </div>
                  </div>

                  <div className="grp-reward-split">
                    <div className="grp-reward-tier">
                      <strong>€600</strong>
                      <span>When your referral becomes a qualifying J&amp;F client</span>
                    </div>
                    <div className="grp-reward-tier">
                      <strong>+ €1,200</strong>
                      <span>After six months of active client cooperation</span>
                    </div>
                  </div>
                </div>

                <p className="grp-hero-terms">Rewards are subject to programme terms.</p>
                <p className="grp-hero-closing">Make a connection. Make a difference.</p>
              </div>

              {/* Right Column - HubSpot Form */}
              <div id="referral" className="grp-form-wrapper">
                <div className="grp-form-frame-box">
                  <HubSpotFormEmbed />

                  <div
                    role="status"
                    aria-live="polite"
                    aria-busy={!isFormLoaded}
                    className={`grp-form-skeleton grp-form-card transition-opacity duration-150 ease-out ${isFormLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100'
                      }`}
                  >
                    <span className="sr-only">
                      {isFormLoaded ? 'Form loaded' : 'Loading form'}
                    </span>
                    <div className="grp-sk grp-sk-title" />
                    <div className="grp-sk grp-sk-line" />
                    <div className="grp-sk grp-sk-line grp-sk-line-short" />
                    <div className="grp-sk-grid">
                      <div className="grp-sk grp-sk-field" />
                      <div className="grp-sk grp-sk-field" />
                      <div className="grp-sk grp-sk-field grp-sk-span" />
                      <div className="grp-sk grp-sk-field" />
                      <div className="grp-sk grp-sk-field" />
                    </div>
                    <div className="grp-sk-footer">
                      <div className="grp-sk-footer-text">
                        <div className="grp-sk grp-sk-line" />
                        <div className="grp-sk grp-sk-line" />
                        <div className="grp-sk grp-sk-line grp-sk-line-short" />
                      </div>
                      <div className="grp-sk grp-sk-captcha" />
                    </div>
                    {isFormSlow ? (
                      <p className="grp-sk-fallback">
                        The form is taking longer than usual.{' '}
                        <a
                          href={CALENDLY_URL}
                          onClick={(e) => {
                            e.preventDefault()
                            pushBookCallClickEvent('global_referral_programme')
                            openBookCall()
                          }}
                        >
                          Book a call
                        </a>{' '}
                        or email{' '}
                        <a href="mailto:info@jacksonandfrank.com">
                          info@jacksonandfrank.com
                        </a>
                        .
                      </p>
                    ) : (
                      <div className="grp-sk grp-sk-button" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STATS TRUST BAR */}
        <div className="grp-stats-bar">
          <div className="grp-container">
            <div className="grp-stats-grid">
              <div className="grp-stats-item">
                <Building2 className="grp-stats-icon" />
                <span>{COMPANY_STATS.employeesPlaced} Employees Placed</span>
              </div>
              <span className="grp-stats-divider" aria-hidden="true">|</span>
              <div className="grp-stats-item">
                <Globe className="grp-stats-icon" />
                <span>{COMPANY_STATS.ownedMarkets} Active Markets</span>
              </div>
              <span className="grp-stats-divider" aria-hidden="true">|</span>
              <div className="grp-stats-item">
                <Clock className="grp-stats-icon" />
                <span>2 Week Onboard Timeline</span>
              </div>
              <span className="grp-stats-divider" aria-hidden="true">|</span>
              <div className="grp-stats-item">
                <Headphones className="grp-stats-icon" />
                <span>{COMPANY_STATS.support} Human Support</span>
              </div>
            </div>
          </div>
        </div>

        {/* HOW IT WORKS */}
        <section className="grp-section">
          <div className="grp-container">
            <div className="grp-section-header grp-section-header-center">
              <span className="grp-section-eyebrow">Simple 3-Step Process</span>
              <h2 className="grp-section-title">How it works</h2>
            </div>

            <div className="grp-timeline">
              {howItWorksSteps.map((step) => (
                <article key={step.num} className="grp-timeline-step">
                  <div className={`grp-timeline-badge ${step.badgeClass}`}>
                    {step.num}
                  </div>
                  <p className="grp-timeline-tag">{step.tag}</p>
                  <h3 className="grp-timeline-title">{step.title}</h3>
                  <p className="grp-timeline-desc">{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* WHO CAN YOU REFER? */}
        <section className="grp-section grp-section-pale">
          <div className="grp-container">
            <div className="grp-section-header">
              <span className="grp-section-eyebrow">Ideal Introductions</span>
              <h2 className="grp-section-title">Who can you refer?</h2>
            </div>

            <div className="grp-targets-grid">
              {referralTargets.map((target) => {
                const Icon = target.icon
                return (
                  <div key={target.label} className="grp-target-card">
                    <div className="grp-target-icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.9} />
                    </div>
                    <p className="grp-target-label">{target.label}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* SHARED PURPOSE */}
        <section className="grp-section">
          <div className="grp-container">
            <div className="grp-purpose-grid">
              <div className="grp-purpose-body">
                <span className="grp-purpose-tag">OUR SHARED PURPOSE</span>
                <h2>
                  More than money.
                  <br />A shared purpose.
                </h2>
                <p>
                  Not in it for the reward? Your introduction can still make a
                  difference.
                </p>
                <p>
                  By recommending Jackson &amp; Frank, you help businesses grow
                  internationally and empower people to pursue their ambitions beyond
                  borders.
                </p>
                <a className="grp-cta-btn" href="#referral">
                  OPEN A DOOR FOR SOMEONE
                  <ArrowRight size={16} strokeWidth={2.4} />
                </a>
              </div>

              <div className="grp-purpose-media-wrap">
                <div className="grp-purpose-media">
                  <Image
                    src="/images/global-referral-shared-purpose.png"
                    alt="Two colleagues greeting each other in a bright international office"
                    fill
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="grp-purpose-img"
                  />
                </div>
                <div className="grp-purpose-badge">
                  <span className="grp-purpose-badge-bar" aria-hidden="true" />
                  <p className="grp-purpose-badge-text">
                    NO BARRIERS TO INTERNATIONAL CAREERS.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="grp-section grp-section-pale">
          <div className="grp-container">
            <div className="grp-faq-layout">
              <div className="grp-faq-sidebar">
                <h2 className="grp-faq-sidebar-title">
                  Frequently asked questions
                </h2>
                <p className="grp-faq-sidebar-subtitle">
                  Can&apos;t find the answer you need? Speak to our team directly.
                </p>
                <a href="#referral" className="grp-faq-sidebar-cta">
                  Make a referral
                </a>
              </div>

              <div className="grp-faq-content">
                <div className="grp-faq-list">
                  {faqItems.map((item, idx) => {
                    const isOpen = openFaqIndex === idx
                    return (
                      <div
                        key={item.question}
                        className="grp-faq-item"
                        data-open={isOpen}
                      >
                        <button
                          type="button"
                          className="grp-faq-trigger"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        >
                          <span>{item.question}</span>
                          <ChevronDown className="grp-faq-chevron" size={18} />
                        </button>
                        {isOpen && <p className="grp-faq-answer">{item.answer}</p>}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <CandidateCTA imageSrc="/images/Gemini_Generated_Image.png" onBookCallClick={() => fireContactConversion()} mobileBackdrop />
      <CampaignFooter />
    </div>
  )
}
