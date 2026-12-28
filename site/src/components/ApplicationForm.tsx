import { Choice, Long, Text } from "@/components/FormFields";
import StepForm from "@/components/StepForm";
import { connected, save } from "@/data/submit";

// Questions come from the InnerEdge Google Form. Field names match the inneredge_applications columns.
export default function ApplicationForm() {
  return (
    <StepForm
      picture="thread"
      submitLabel="Submit application"
      privacyNote="I’ll only use your details to respond to your application."
      steps={[
        { title: "Personal details", content: <>
      <Text name="fullName" title="Full Name" autoComplete="name" hint="Please enter your name." />
      <Text name="email" title="Email ID" type="email" autoComplete="email" hint="Please enter a valid email address." />
      <Text name="mobile" title="Mobile Number" type="tel" autoComplete="tel" pattern="[0-9+\(\)\-\s]{7,20}" hint="Please enter a valid mobile number." />
      <Text name="location" title="City & Country of Residence" hint="Please enter your city and country." />
      <Choice name="contactBy" title="Preferred way of communication" options={["Email", "Phone", "WhatsApp"]} />
      <div className="sm:col-span-2">
        <Text name="profileUrl" title="LinkedIn / Instagram Profile URL" hint="Please add your profile link." />
      </div>
        </> },
        { title: "About you", intro: "All questions are required unless marked optional.", content: <>
      <Long name="about" title="Tell me more about yourself: career/business, personal life or anything you would like to share." />
      <Choice name="role" title="Which best describes you?" options={["Business Owner", "Coach / Consultant", "Manager / Team Leader", "Director", "Executive", "Other"]} />
      <Choice name="experience" title="Where are you on your work journey?" options={["Less than 3 years", "3-5 Years", "5-7 years", "7-10 years", "10+ years"]} />
      <Choice name="revenue" title="What is your current annual revenue?" options={["Under 30L", "30L - 50L", "50L - 70L", "70L - 100L", "100L +"]} />
      <Long name="notes" title="Anything else you would like to add? (optional)" optional />
        </> },
        { title: "Your goals", content: <>
      <Long name="goal" title="What inspired you to seek coaching at this moment? What is your current goal or a challenge you are facing? How is this impacting your career/business and life?" note="Example: Anxiety, Burnout, Self-doubt, Fear of Judgements, Decision Fatigue, Perfectionism, Tough life Transition like Divorce or Single parenting." />
      <Long name="triedSoFar" title="What have you tried so far to address this challenge/goal? Have you worked with a coach, therapist or a mentor before? What worked and what didn’t?" />
        </> },
        { title: "Getting started", content: <>
      <Choice name="urgency" title="How urgent is this for you to fix?" options={["Extremely urgent", "It's important", "It's somewhat important", "It's not that important"]} />
      <Choice name="readiness" stacked title="Private 1:1 coaching is a significant investment. Are you ready to invest in yourself at that level?" options={["Yes, I am ready to invest time, energy, and financial resources to create meaningful change.", "I am exploring options, but not sure if I'm ready to invest yet.", "I'm not ready to invest at this time."]} />
      <Choice name="timeline" title="What's your timeline for getting started?" options={["Immediately (within 1-2 Weeks)", "Within the next month", "Within the next 2-3 months"]} />
        </> },
      ]}
      save={(data) => save("inneredge_applications", data)}
      done={(data) => (
        <>
          {!connected && <p className="rounded-md bg-[#f9ebe2] px-4 py-3 font-semibold text-heading">This is a prototype, so your application was not sent or saved.</p>}
          <h2 className="big text-heading">Thank you for taking the time to apply, {String(data.get("fullName")).trim().split(" ")[0]}!</h2>
          <p>I personally read every application because I believe meaningful growth begins with understanding the person behind the goals.</p>
          <p>I’ll review your application and get back to you personally.</p>
          <p>If I feel InnerEdge™ is the right fit for what you’re looking to create, the next step will be a complimentary conversation where we can explore your aspirations, understand what you’re looking for and see how we might work together.</p>
          <p>In the meantime, take a moment to appreciate that you’ve made time for yourself and your growth. That’s a meaningful first step.</p>
          <p>I look forward to connecting with you and exploring the possibility of working together.</p>
          <p>Warmly,<br />Mallika</p>
        </>
      )}
    />
  );
}
