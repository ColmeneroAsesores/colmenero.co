# Publicación de Colmenero.co

1. Crea una rama, abre un PR y comprueba que `validar` pase.
2. Revisa el PR y fusiónalo a `main` para autorizar producción. Abrir o actualizar un PR no publica.
3. El trabajo `produccion` en Actions solo aparece tras un push a `main` y verifica la versión en el dominio. HostGator consulta GitHub cada 15 minutos y solo publica el último commit de `main` si GitHub confirma que su trabajo `validar` pasó.
4. El marcador público [colmenero-release.txt](https://colmenero.co/colmenero-release.txt) muestra el SHA publicado; Actions también comprueba la portada y Obra.

No se usan contraseñas FTP ni tokens. La copia de cPanel y los archivos de automatización permanecen fuera de la carpeta pública. El script publica solo las rutas autorizadas y no borra archivos ajenos ni rutas retiradas; si agregas una carpeta pública, revisa y amplía la lista en `scripts/deploy-cpanel.sh`.

## Volver a la última versión funcional

En GitHub, abre el último PR defectuoso y usa **Revert** para crear un PR inverso. Si hubo varios cambios, revierte los PR necesarios en una rama, conservando `.github/workflows/deploy.yml` y estos scripts. Confirma que el diff recupera el contenido de la última revisión funcional, valida y fusiona. El siguiente despliegue sobrescribe esos archivos con la versión restaurada. Si una ruta fue añadida por error y debe dejar de ser pública, este despliegue no la borra: identifica ese archivo o directorio exacto para retirarlo por separado. No hagas force-push a `main`.

## Operación del hosting

Cron ejecuta `/bin/bash .../repositories/colmenero.co/scripts/poll-deploy.sh`. Usa el clon actual y un bloqueo en el servidor compartido con el despliegue manual de cPanel. El cron solo aplica revisiones validadas; nunca ejecuta un PR abierto. Si se cambia el script de arranque (`poll-deploy.sh`), actualiza una vez la copia privada desde cPanel para incorporar ese cambio. El script de publicación (`deploy-cpanel.sh`) sí se toma de cada revisión validada automáticamente.
