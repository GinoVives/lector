# Lector de timbre electrónico SII

Lee el timbre impreso en documentos tributarios chilenos para copiar sus datos sin digitarlos.

## Lenguaje

**Documento**:
Documento tributario electrónico chileno impreso que trae un timbre.
_Evitar_: factura como nombre genérico, DTE

**Factura**:
Documento de tipo 33 o 34, que identifica al receptor con su RUT.

**Boleta**:
Documento de tipo 39 o 41, que normalmente trae un receptor genérico.

**Comprobante de pago**:
Papel que entrega la máquina de tarjetas; no trae timbre y por lo tanto no es un documento para este proyecto.
_Evitar_: boleta, voucher

**Timbre**:
Código PDF417 impreso en un documento, con sus datos principales y una firma.
_Evitar_: código de barras, QR, TED

**Timbre íntegro**:
Timbre cuyos datos coinciden con su propia firma; no dice nada sobre la validez del documento ante el SII.
_Evitar_: factura válida, documento verificado

**CAF**:
Autorización con que el SII entrega a un emisor un rango de folios; viaja dentro del timbre.

**CAF auténtico**:
CAF cuya firma corresponde a la clave del SII; no dice si el documento fue anulado ni si el papel es una copia.
_Evitar_: autorizado por el SII, documento válido

**Detalle corto**:
Descripción del primer ítem del documento, de hasta 40 caracteres; no es la compra completa.
_Evitar_: detalle, primer ítem

**Emisor**:
Empresa que emite el documento y vende.
_Evitar_: proveedor, comercio

**Receptor**:
Persona o empresa a la que se emite el documento.
_Evitar_: cliente, comprador

**Receptor genérico**:
RUT 66.666.666-6, usado cuando el documento no identifica al receptor.

## Relaciones

- Un **Documento** trae un solo **Timbre**, un **Emisor** y un **Receptor**.
- Un **Timbre** contiene un solo **CAF**, y su folio debe caer dentro del rango autorizado.
- Una **Factura** y una **Boleta** son **Documentos**; un **Comprobante de pago** no lo es.

## Diálogo de ejemplo

> **Dev:** "La app no lee este papel del almacén. ¿Es una **Boleta** borrosa?"
> **Experto:** "No, es el **Comprobante de pago** de la tarjeta: no trae **Timbre**, así que no hay nada que leer."

## Ambigüedades resueltas

- "Factura" se usaba para cualquier papel tributario. Resuelto: el genérico es **Documento**; **Factura** y **Boleta** son tipos distintos, con metas de lectura separadas.
