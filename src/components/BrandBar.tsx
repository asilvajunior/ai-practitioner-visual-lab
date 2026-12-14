import { Link } from 'react-router-dom';
import { AwsIcon } from './aws';

/** Barra superior: nome do laboratório e da certificação. */
export function BrandBar() {
  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <AwsIcon name="bedrock" size={36} />
          <div className="leading-tight">
            <p className="text-sm font-bold text-ink">AI Practitioner Visual Lab</p>
            <p className="text-[11px] text-slate-500">Conceitos de IA e ML para a AWS Certified AI Practitioner (AIF-C01)</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
