# API Fiscal - Documentação Técnica

## Visão Geral

A API Fiscal do FISCAL.MZ implementa os requisitos legais de emissão de documentos fiscais em Moçambique, incluindo:

- Geração de QR Code fiscal
- Hash sequencial encadeado (SHA-256)
- Código de validação alfanumérico
- Validação pública de documentos

## Base URL

```
https://api.fiscal.mz/v1
```

## Autenticação

A maioria dos endpoints requer autenticação via JWT Bearer token:

```
Authorization: Bearer <token>
```

Endpoints públicos (sem autenticação):
- `GET /fiscal/emissao/validar`

---

## Endpoints

### 1. Emitir Documento Fiscal

Emite um documento fiscalmente, gerando QR Code, hash e código de validação.

**Endpoint:** `POST /fiscal/emissao/{documentoId}/emitir`

**Autenticação:** Requerida

**Parâmetros:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| documentoId | string (UUID) | ID do documento a emitir |

**Resposta de Sucesso (200):**
```json
{
  "success": true,
  "message": "Documento emitido fiscalmente com sucesso",
  "data": {
    "documentoId": "uuid",
    "numero": "FT 000001",
    "hash": "a1b2c3d4e5f6...",
    "codigoValidacao": "ABCD1234",
    "qrCodeData": "123456789;999999999;MZ;FT;FT 000001;2025-03-08;160.00;1160.00;a1b2;ATCUD000;1",
    "qrCodeImage": "data:image/png;base64,...",
    "dataEmissao": "2025-03-08T00:00:00Z"
  }
}
```

---

### 2. Emitir Factura Direta

Cria e emite uma factura diretamente (workflow simplificado).

**Endpoint:** `POST /fiscal/emissao/factura`

**Autenticação:** Requerida

**Request Body:**
```json
{
  "entidadeId": "uuid",
  "serie": "FT",
  "linhas": [
    {
      "artigoId": "uuid",
      "descricao": "Produto A",
      "quantidade": 2,
      "precoUnitario": 500.00,
      "taxaIva": 16
    }
  ],
  "observacoes": "Opcional"
}
```

**Resposta de Sucesso (200):**
```json
{
  "success": true,
  "message": "Factura emitida com sucesso",
  "data": {
    "documentoId": "uuid",
    "numero": "FT 000001",
    "hash": "a1b2c3d4e5f6...",
    "codigoValidacao": "ABCD1234",
    "qrCodeData": "...",
    "qrCodeImage": "data:image/png;base64,...",
    "total": 1160.00
  }
}
```

---

### 3. Validar Documento (Público)

Valida a autenticidade de um documento fiscal pelo código de validação.

**Endpoint:** `GET /fiscal/emissao/validar?codigo={codigo}`

**Autenticação:** Não requerida (público)

**Parâmetros Query:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| codigo | string (8 chars) | Código de validação do documento |

**Resposta de Sucesso - Documento Válido (200):**
```json
{
  "success": true,
  "valido": true,
  "documento": {
    "numero": "FT 000001",
    "tipo": "FACTURA",
    "dataEmissao": "2025-03-08T00:00:00Z",
    "empresa": "Empresa ABC, Lda",
    "entidade": "Cliente XYZ",
    "total": 1160.00,
    "estado": "EMITIDA"
  }
}
```

**Resposta - Documento Inválido (200):**
```json
{
  "success": false,
  "valido": false,
  "mensagem": "Documento não encontrado"
}
```

---

### 4. Download PDF da Factura

Gera e faz download do PDF da factura com QR Code.

**Endpoint:** `GET /fiscal/emissao/{documentoId}/pdf`

**Autenticação:** Requerida

**Parâmetros:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| documentoId | string (UUID) | ID do documento |

**Resposta:** Arquivo PDF (`Content-Type: application/pdf`)

---

### 5. Relatório de Validação

Gera relatório de validação de documentos emitidos num período.

**Endpoint:** `GET /fiscal/emissao/relatorio-validacao?dataInicio={data}&dataFim={data}`

**Autenticação:** Requerida

**Parâmetros Query:**
| Parâmetro | Tipo | Formato | Descrição |
|-----------|------|---------|-----------|
| dataInicio | string | YYYY-MM-DD | Data inicial |
| dataFim | string | YYYY-MM-DD | Data final |

**Resposta de Sucesso (200):**
```json
{
  "success": true,
  "data": {
    "periodo": {
      "inicio": "2025-03-01",
      "fim": "2025-03-08"
    },
    "totalDocumentos": 15,
    "documentosValidos": 15,
    "documentos": [
      {
        "documento": "FT 000001",
        "data": "2025-03-08T00:00:00Z",
        "hash": "a1b2c3d4...",
        "valido": true,
        "encadeado": true
      }
    ]
  }
}
```

---

### 6. Validar String QR Code

Valida o formato de uma string de QR Code.

**Endpoint:** `POST /fiscal/emissao/validar-qrcode`

**Autenticação:** Requerida

**Request Body:**
```json
{
  "qrCode": "123456789;999999999;MZ;FT;FT 000001;2025-03-08;160.00;1160.00;a1b2;ATCUD000;1"
}
```

**Resposta (200):**
```json
{
  "success": true,
  "valido": true,
  "dados": {
    "nifEmissor": "123456789",
    "nifCliente": "999999999",
    "paisCliente": "MZ",
    "tipoDocumento": "FT",
    "documento": "FT 000001",
    "data": "2025-03-08",
    "ivaTotal": 160.00,
    "total": 1160.00,
    "hash": "a1b2",
    "certificado": "ATCUD000",
    "pos": 1
  }
}
```

---

## Formato do QR Code

O QR Code segue o formato padronizado (separado por `;`):

```
NIF_EMISSOR;NIF_CLIENTE;PAIS_CLIENTE;TIPO_DOC;NUM_DOC;DATA;TOTAL_IVA;TOTAL;HASH;CERTIFICADO;POS
```

### Exemplo:
```
123456789;999999999;MZ;FT;FT 000001;2025-03-08;160.00;1160.00;a1b2;ATCUD000;1
```

### Tipos de Documento:
| Código | Descrição |
|--------|-----------|
| FT | Factura |
| FR | Factura-Recibo |
| NC | Nota de Crédito |
| ND | Nota de Débito |
| RG | Recibo |
| GT | Guia de Transporte |
| PF | Proforma |
| OR | Cotação/Orçamento |
| OT | Outros |

---

## Estrutura do Hash Fiscal

O hash é calculado usando SHA-256 sobre os seguintes campos:

```
SHA256(DATA;NUMERO_DOCUMENTO;TOTAL;HASH_ANTERIOR;CHAVE_PRIVADA)
```

### Encadeamento:
- O hash do documento anterior é incluído no cálculo
- Isso garante a integridade da sequência de documentos
- O primeiro documento de cada série não tem hash anterior

---

## Códigos de Erro

| Código | Descrição |
|--------|-----------|
| 400 | Bad Request - Dados inválidos |
| 401 | Unauthorized - Token inválido ou expirado |
| 404 | Not Found - Documento não encontrado |
| 409 | Conflict - Documento já processado |
| 500 | Internal Server Error - Erro interno |

---

## Exemplo de Fluxo Completo

### 1. Criar e Emitir Factura:
```bash
# Emitir factura direta
POST /fiscal/emissao/factura
{
  "entidadeId": "uuid",
  "serie": "FT",
  "linhas": [{
    "artigoId": "uuid",
    "descricao": "Serviço de Consultoria",
    "quantidade": 1,
    "precoUnitario": 1000.00,
    "taxaIva": 16
  }]
}

# Resposta inclui codigoValidacao
```

### 2. Validar Documento:
```bash
# Cliente valida o documento recebido
GET /fiscal/emissao/validar?codigo=ABCD1234

# Resposta confirma autenticidade
```

### 3. Download PDF:
```bash
# Download do PDF com QR Code
GET /fiscal/emissao/{documentoId}/pdf

# Retorna arquivo PDF
```

---

## Interface Web de Validação

A aplicação inclui uma página pública de validação:

```
https://fiscal.mz/validar
```

Esta página permite:
- Inserir o código de validação
- Visualizar os detalhes do documento
- Confirmar a autenticidade

---

## Notas de Implementação

1. **Idempotência**: O endpoint de emissão verifica se o documento já foi emitido
2. **Transações**: A emissão fiscal usa transações separadas para evitar deadlocks
3. **Logging**: Todas as emissões são registadas no Event Store
4. **QR Code**: A imagem do QR Code é gerada em base64 para inclusão em PDFs

---

## Segurança

- Chave privada do certificado armazenada em variável de ambiente
- Validação de NUIT (checksum) antes da emissão
- Rate limiting em endpoints públicos
- Auditoria de todas as emissões
