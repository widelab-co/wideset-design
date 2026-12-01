// Poppins (open, OFL) for the Ember brand, loaded on the page that shows it.
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';

import {
  Button,
  Card,
  Checkbox,
  cn,
  FormField,
  ProgressBar,
  SegmentedControl,
  StatusBadge,
  Switch,
  TextInput,
} from '@wideset/react';
import { type CSSProperties, type ReactNode, useEffect, useId, useState } from 'react';

import { CodeBlock } from '../CodeBlock';
import { type Brand, brandCss, BRANDS, brandVariables } from './brand';

/** Whether the page is dark, following the toggle in the top bar; `null` until mounted. */
const usePageDark = () => {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains('dark'));
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return dark;
};

/**
 * Live components in one brand and mode. An app sets the brand on `:root`, where Wideset's tokens
 * resolve; to brand one element, the stage re-declares its mode's tokens on itself (`.dark`, or the
 * docs' generated `.docs-light`) under the brand's primitives. Until mounted it is the page's own.
 */
const Stage = ({
  brand,
  dark,
  pageDark,
  children,
}: {
  brand: Brand;
  dark: boolean;
  pageDark: boolean | null;
  children: ReactNode;
}) => {
  const style: Record<string, string> = brand.primary ? brandVariables(brand.primary) : {};
  if (brand.font)
    Object.assign(style, { fontFamily: brand.font.stack, '--font-ws-sans': brand.font.stack });
  return (
    <div
      className={cn(
        'flex min-h-[20rem] items-center justify-center rounded-ws-container-md p-ws-9 text-ws-static-base sm:p-ws-14',
        pageDark !== null && (dark ? 'dark' : 'docs-light'),
        pageDark === null || dark === pageDark
          ? 'bg-ws-static-alpha-subtle'
          : 'bg-ws-static-background',
      )}
      style={style as CSSProperties}
    >
      {children}
    </div>
  );
};

const Field = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => (
  <div className="flex items-center gap-ws-5">
    <span id={id} className="typography-label-sm text-ws-static-subtle">
      {label}
    </span>
    {children}
  </div>
);

const BrandPick = ({
  id,
  brands,
  value,
  onChange,
}: {
  id: string;
  brands: Brand[];
  value: string;
  onChange: (id: string) => void;
}) => (
  <Field id={id} label="Brand">
    <SegmentedControl
      size="sm"
      value={value}
      onValueChange={(next) => next && onChange(next)}
      aria-labelledby={id}
    >
      {brands.map((brand) => (
        <SegmentedControl.Item key={brand.id} value={brand.id}>
          {brand.label}
        </SegmentedControl.Item>
      ))}
    </SegmentedControl>
  </Field>
);

/** A plan card: the brand on the button, the bar, the switch and the focus ring; the badge keeps its status colour. */
const PlanCard = () => (
  <Card className="w-[24rem] max-w-full">
    <Card.Header>
      <div className="flex items-center justify-between gap-ws-9">
        <Card.Title asChild>
          <div>Growth plan</div>
        </Card.Title>
        <Card.Action>
          <StatusBadge color="positive" size="sm">
            Active
          </StatusBadge>
        </Card.Action>
      </div>
    </Card.Header>
    <Card.Content>
      <div className="flex flex-col gap-ws-12">
        <ProgressBar value={38} max={40}>
          <ProgressBar.Header>
            <ProgressBar.Label>Seats used</ProgressBar.Label>
            <ProgressBar.Value>38 / 40</ProgressBar.Value>
          </ProgressBar.Header>
          <ProgressBar.Track />
          <ProgressBar.Description>2 seats left on this plan</ProgressBar.Description>
        </ProgressBar>
        <Switch size="sm" defaultChecked>
          <Switch.Label>Email me before seats run out</Switch.Label>
        </Switch>
        <div className="flex gap-ws-5">
          <TextInput
            size="sm"
            type="email"
            placeholder="name@company.com"
            aria-label="Email to invite"
            className="min-w-0 flex-1"
          />
          <Button size="sm">Invite</Button>
        </div>
      </div>
    </Card.Content>
  </Card>
);

/** A tenant's sign-in: the brand on the submit button, the checkbox and the focus rings. */
const SignInCard = ({ brand }: { brand: Brand }) => {
  const id = useId();
  return (
    <form
      noValidate
      aria-labelledby={`${id}-title`}
      onSubmit={(event) => event.preventDefault()}
      className="flex w-[22rem] max-w-full flex-col gap-ws-12 rounded-ws-container-xl bg-ws-static-foreground p-ws-12 shadow-ws-low"
    >
      <span id={`${id}-title`} className="typography-title-sm text-ws-static-strong">
        Sign in to {brand.label}
      </span>
      <FormField label="Work email" htmlFor={`${id}-email`}>
        <TextInput
          id={`${id}-email`}
          type="email"
          autoComplete="off"
          placeholder="you@company.com"
        />
      </FormField>
      <FormField label="Password" htmlFor={`${id}-password`}>
        <TextInput
          id={`${id}-password`}
          type="password"
          autoComplete="off"
          placeholder="Enter your password"
        />
      </FormField>
      <Checkbox label="Keep me signed in" defaultChecked />
      <Button type="submit" size="lg" className="w-full">
        Sign in
      </Button>
    </form>
  );
};

/** Brand presets on live components, with the stylesheet each one is. */
export const RebrandDemo = () => {
  const id = useId();
  const pageDark = usePageDark();
  const [brandId, setBrandId] = useState('harbor');
  const brand = BRANDS.find((item) => item.id === brandId) ?? BRANDS[0];
  return (
    <div className="mt-ws-9 flex flex-col gap-ws-7">
      <BrandPick id={`${id}-brand`} brands={BRANDS} value={brandId} onChange={setBrandId} />
      <Stage brand={brand} dark={pageDark ?? false} pageDark={pageDark}>
        <PlanCard />
      </Stage>
      <CodeBlock
        code={brandCss(brand)}
        lang="css"
        toolbar={
          <span className="font-ws-mono typography-caption-md text-ws-static-subtle">
            brand.css
          </span>
        }
        className="[&_pre]:max-h-[20rem] [&_pre]:overflow-y-auto"
      />
    </div>
  );
};

const TENANTS = BRANDS.filter((brand) => brand.id === 'harbor' || brand.id === 'ember');

/** Two tenants' brands, each in light and dark, switched at runtime. */
export const MultiThemeDemo = () => {
  const id = useId();
  const pageDark = usePageDark();
  const [mode, setMode] = useState<'light' | 'dark' | null>(null);
  const [tenantId, setTenantId] = useState(TENANTS[0].id);
  const tenant = TENANTS.find((item) => item.id === tenantId) ?? TENANTS[0];
  const dark = mode ? mode === 'dark' : (pageDark ?? false);
  return (
    <div className="mt-ws-9 flex flex-col gap-ws-7">
      <div className="flex flex-wrap items-center gap-x-ws-14 gap-y-ws-7">
        <Field id={`${id}-mode`} label="Mode">
          <SegmentedControl
            size="sm"
            value={dark ? 'dark' : 'light'}
            onValueChange={(next) => (next === 'light' || next === 'dark') && setMode(next)}
            aria-labelledby={`${id}-mode`}
          >
            <SegmentedControl.Item value="light">Light</SegmentedControl.Item>
            <SegmentedControl.Item value="dark">Dark</SegmentedControl.Item>
          </SegmentedControl>
        </Field>
        <BrandPick id={`${id}-brand`} brands={TENANTS} value={tenantId} onChange={setTenantId} />
      </div>
      <Stage brand={tenant} dark={dark} pageDark={pageDark}>
        <SignInCard brand={tenant} />
      </Stage>
    </div>
  );
};
