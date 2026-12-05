export default function SalaryTerms({ summary, className, children }) {
  return <details className={className}>
    <summary>{summary}</summary>
    <p><strong>LPA</strong> means lakh rupees per year. <strong>CTC</strong> is the employer’s total annual cost, which can include variable pay, benefits and employer contributions.</p>
    <p><strong>Gross salary</strong> is your pay before employee deductions. <strong>Take-home pay</strong> is what you receive after deductions such as taxes and employee provident fund contributions.</p>
    {children}
  </details>;
}
