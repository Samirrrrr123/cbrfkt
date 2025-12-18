const soap = require('soap');
const express = require('express');
const bodyParser = require('body-parser');
const xml2js = require('xml2js');

const app = express();

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<definitions name="CBRService"
  targetNamespace="http://example.com/cbr"
  xmlns:tns="http://example.com/cbr"
  xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/"
  xmlns:xsd="http://www.w3.org/2001/XMLSchema"
  xmlns:soapenc="http://schemas.xmlsoap.org/soap/encoding/"
  xmlns:wsdl="http://schemas.xmlsoap.org/wsdl/"
  xmlns="http://schemas.xmlsoap.org/wsdl/">

  <types>
    <xsd:schema targetNamespace="http://example.com/cbr">
      <xsd:element name="getValutes">
        <xsd:complexType/>
      </xsd:element>
      <xsd:element name="getValutesResponse">
        <xsd:complexType>
          <xsd:sequence>
            <xsd:element name="result" type="xsd:string"/>
          </xsd:sequence>
        </xsd:complexType>
      </xsd:element>
      
      <xsd:element name="getValute">
        <xsd:complexType>
          <xsd:sequence>
            <xsd:element name="code" type="xsd:string"/>
            <xsd:element name="fromDate" type="xsd:string"/>
            <xsd:element name="toDate" type="xsd:string"/>
          </xsd:sequence>
        </xsd:complexType>
      </xsd:element>
      <xsd:element name="getValuteResponse">
        <xsd:complexType>
          <xsd:sequence>
            <xsd:element name="result" type="xsd:string"/>
          </xsd:sequence>
        </xsd:complexType>
      </xsd:element>
    </xsd:schema>
  </types>

  <message name="getValutesRequest">
    <part name="parameters" element="tns:getValutes"/>
  </message>
  <message name="getValutesResponse">
    <part name="parameters" element="tns:getValutesResponse"/>
  </message>
  
  <message name="getValuteRequest">
    <part name="parameters" element="tns:getValute"/>
  </message>
  <message name="getValuteResponse">
    <part name="parameters" element="tns:getValuteResponse"/>
  </message>

  <portType name="CBRPort">
    <operation name="getValutes">
      <input message="tns:getValutesRequest"/>
      <output message="tns:getValutesResponse"/>
    </operation>
    <operation name="getValute">
      <input message="tns:getValuteRequest"/>
      <output message="tns:getValuteResponse"/>
    </operation>
  </portType>

  <binding name="CBRBinding" type="tns:CBRPort">
    <soap:binding style="document" transport="http://schemas.xmlsoap.org/soap/http"/>
    <operation name="getValutes">
      <soap:operation soapAction="getValutes"/>
      <input>
        <soap:body use="literal"/>
      </input>
      <output>
        <soap:body use="literal"/>
      </output>
    </operation>
    <operation name="getValute">
      <soap:operation soapAction="getValute"/>
      <input>
        <soap:body use="literal"/>
      </input>
      <output>
        <soap:body use="literal"/>
      </output>
    </operation>
  </binding>

  <service name="CBRService">
    <port name="CBRPort" binding="tns:CBRBinding">
      <soap:address location="http://localhost:8000/cbr"/>
    </port>
  </service>
</definitions>`;

const service = {
  CBRService: {
    CBRPort: {
      getValutes: function(args, callback, headers) {
        console.log('SOAP: getValutes called');
        
        const mockData = [
          { code: 'R01010', name: 'Австралийский доллар', value: 60.12 },
          { code: 'R01020A', name: 'Фунт стерлингов', value: 110.45 },
          { code: 'R01235', name: 'Доллар США', value: 92.34 },
          { code: 'R01239', name: 'Евро', value: 100.56 },
          { code: 'R01375', name: 'Китайский юань', value: 12.89 }
        ];
        
        const result = {
          getValutesResponse: {
            result: JSON.stringify(mockData)
          }
        };
        
        console.log('Returning mock data for getValutes');
        callback(result);
      },

      getValute: function(args, callback, headers) {
        console.log('SOAP: getValute called with:', args);
        
        const mockData = [
          { date: '01.12.2024', value: 90.5 },
          { date: '02.12.2024', value: 90.6 },
          { date: '03.12.2024', value: 90.4 },
          { date: '04.12.2024', value: 90.7 },
          { date: '05.12.2024', value: 90.8 }
        ];
        
        const result = {
          getValuteResponse: {
            result: JSON.stringify(mockData)
          }
        };
        
        console.log('Returning mock data for getValute');
        callback(result);
      }
    }
  }
};

app.get('/wsdl', (req, res) => {
  res.type('application/xml');
  res.send(xml);
});

app.use(bodyParser.raw({ type: () => true, limit: '5mb' }));

soap.listen(app, '/cbr', service, xml, () => {
  console.log('SOAP server initialized');
});

app.get('/', (req, res) => {
  res.send(`
    <h1>CBR SOAP Proxy Server</h1>
    <p><strong>WSDL:</strong> <a href="/wsdl">/wsdl</a></p>
    <p><strong>SOAP Endpoint:</strong> /cbr</p>
    <p><strong>Available methods:</strong></p>
    <ul>
      <li>getValutes() - returns all currencies</li>
      <li>getValute(code, fromDate, toDate) - returns currency history</li>
    </ul>
    <p>Use SOAP client to test: node client.js</p>
  `);
});

const PORT = 8000;
app.listen(PORT, () => {
  console.log(`=== CBR SOAP Proxy Server ===`);
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`WSDL:   http://localhost:${PORT}/wsdl`);
  console.log(`SOAP:   http://localhost:${PORT}/cbr`);
  console.log(`================================`);
});