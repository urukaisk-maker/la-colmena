import proyectos from '@/data/proyectos.json';
import { ColmenaHub } from '@/components/ColmenaHub';
import type { Proyecto } from '@/lib/catalogo';

export default function Home() {
  return <ColmenaHub proyectos={proyectos as Proyecto[]} />;
}
