// Existing external Google Play policy addresses. Historical content is archived in references/privacy-policy-history.json.
export const commonLegacy='https://github.com/MariusStupu/MarSoft/blob/main/Privacy_Policy';
export const policyUrls:Record<string,string>={
  vitaguard:'https://marsoftltd.github.io/MarSoft/vitaguard/privacy-policy.html',
  timeguard:'https://marsoftltd.github.io/TimeGuard/',
  'qr-scanner':'https://github.com/MarSoftLtd/MarSoft/blob/main/Privacy_Policy',
  'cuvant-ortodox':'https://github.com/MarSoftLtd/MarSoft/',
  memoriai:'https://raw.githubusercontent.com/MarSoftLtd/MarSoft/main/Privacy_Policy',
};
for(const id of ['radio-style','calendar-ortodox','povesti','calendar-simplu','sleep-tight-baby'])policyUrls[id]=commonLegacy;
