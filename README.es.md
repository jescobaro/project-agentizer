# project-agentizer

[English](README.md) · **Español**

Dos agentes de [OpenCode](https://opencode.ai) que preparan un proyecto para el desarrollo asistido por IA:

- **`project-agentizer`** explora el proyecto, pregunta lo que no puede deducir y redacta su `AGENTS.md` (y un `DESIGN.md` si el proyecto tiene interfaz de usuario). Solo escribe archivos Markdown, pide confirmación antes de cada escritura y solo ejecuta comandos de Git de lectura.
- **`agent-designer`** diseña y revisa agentes de OpenCode específicos del proyecto: alcance, permisos, skills y colaboración. `project-agentizer` le pasa el trabajo cuando la documentación está aprobada y OpenCode es la plataforma elegida.

## Requisitos

- OpenCode V2
- Node.js 18 o superior (solo para el instalador)

## Instalación

Global, para todos los proyectos (`~/.config/opencode/agents`):

```sh
npx github:jescobaro/project-agentizer
```

Solo para el proyecto actual (`.opencode/agents`):

```sh
npx github:jescobaro/project-agentizer --project
```

| Opción | Efecto |
|---|---|
| `--project` | Instala en `./.opencode/agents` |
| `--dir <ruta>` | Instala en otra carpeta de agentes |
| `--uninstall` | Elimina los agentes; pregunta antes de borrar un archivo modificado |
| `--force` | Sobrescribe o elimina sin preguntar |
| `--dry-run` | Muestra lo que haría sin escribir nada |

El instalador nunca sobrescribe un agente que hayas modificado salvo que lo confirmes o uses `--force`. OpenCode recarga los agentes automáticamente; usa `/reload` si no aparecen.

Para instalarlo a mano, copia los archivos de [`agents/`](agents/) en una de esas carpetas.

## Uso

Selecciona **project-agentizer** como agente principal en un proyecto, o pídeselo a tu agente actual:

```text
Usa el subagente project-agentizer para preparar este proyecto.
```

Te preguntará qué plataformas de agentes de código usa el proyecto, reunirá contexto, te mostrará los borradores de `AGENTS.md` / `DESIGN.md` para que los apruebes y solo entonces los escribirá.

### Idioma

Los dos agentes te responden en el idioma en que les escribas (en inglés si no está claro), pero todo lo que producen —documentación, definiciones de agentes, código y ejemplos— se escribe en inglés. Si quieres un archivo concreto en otro idioma, pídelo explícitamente.

## Configuración

Ningún agente fija un modelo, así que usan el de la sesión. Para elegir uno, añade esto a tu `opencode.jsonc`:

```jsonc
{
  "agents": {
    "project-agentizer": { "model": "anthropic/claude-sonnet-5-5" },
    "agent-designer": { "model": "anthropic/claude-opus-5-5#high" }
  }
}
```

### Complementos opcionales

`agent-designer` los usa si están instalados y funciona sin ellos:

- el skill `find-skills`, para buscar skills que recomendar;
- un subagente `skill-builder`, para crear skills propios.

### Reglas de seguridad de Git recomendadas

Los dos agentes ya limitan su propio acceso al shell a comandos de Git de solo lectura. Para bloquear los comandos destructivos de Git en todos los agentes, añade estas políticas globales a `~/.config/opencode/opencode.jsonc`:

```jsonc
{
  "policies": [
    { "action": "tool.use", "resource": "shell:git push *", "effect": "deny" },
    { "action": "tool.use", "resource": "shell:git reset *--hard*", "effect": "deny" },
    { "action": "tool.use", "resource": "shell:git clean *", "effect": "deny" },
    { "action": "tool.use", "resource": "shell:git rebase *", "effect": "deny" },
    { "action": "tool.use", "resource": "shell:git commit *--amend*", "effect": "deny" },
    { "action": "tool.use", "resource": "shell:git restore *", "effect": "deny" }
  ]
}
```

## Desarrollo

```sh
npm test
```

## Licencia

[MIT](LICENSE)
