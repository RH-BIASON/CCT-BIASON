import unittest

from server import looks_like_mediador_layout_change, parse_mediador_results


VALID_MEDIADOR_HTML = """
<table>
  <tr indice="MR012345/2099">
    <td align="left" style="width: 200px">RS009999/2099</td>
    <td align="left" style="width: 200px">Convenção Coletiva</td>
    <td>01/01/2099 - 31/12/2099</td>
    <td class="textoConsulta2" colspan="3" align="left">
      SINDICATO DOS EMPREGADOS DE TESTE<br>
      SINDICATO PATRONAL DE TESTE
    </td>
    <a href="#" onclick="fDownload('ResumoVisualizarSalvarMsWordDoc','12345678000199')">download</a>
  </tr>
</table>
"""


BROKEN_LAYOUT_HTML = """
<html>
  <body>
    <div>consultaAvancada</div>
    <div>ResumoVisualizarSalvarMsWordDoc</div>
    <div>MR012345/2099</div>
    <div>Layout novo sem a tabela antiga</div>
  </body>
</html>
"""


class MediadorParserSmokeTest(unittest.TestCase):
    def test_parse_mediador_results_reads_expected_fields(self):
        results = parse_mediador_results(VALID_MEDIADOR_HTML)

        self.assertEqual(len(results), 1)
        result = results[0]
        self.assertEqual(result["requestNumber"], "MR012345/2099")
        self.assertEqual(result["registrationNumber"], "RS009999/2099")
        self.assertEqual(result["kind"], "CCT")
        self.assertEqual(result["companyDocument"], "12345678000199")
        self.assertEqual(result["employeeUnion"], "SINDICATO DOS EMPREGADOS DE TESTE")
        self.assertEqual(result["employerUnion"], "SINDICATO PATRONAL DE TESTE")
        self.assertEqual(result["status"], "active")

    def test_layout_change_detection_flags_mediador_like_response_without_rows(self):
        self.assertTrue(looks_like_mediador_layout_change(BROKEN_LAYOUT_HTML))

    def test_layout_change_detection_ignores_irrelevant_html(self):
        self.assertFalse(looks_like_mediador_layout_change("<html><body>pagina comum</body></html>"))


if __name__ == "__main__":
    unittest.main()
